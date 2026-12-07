/**
 * Runs an agent's RPA process tools on the user's own robot (UiPath Assistant) through Robot.js.
 *
 * Only agents whose GET response has `hasLocalRobotTools` use this, so Robot.js is loaded only for them.
 * The flow, all through existing event metadata:
 * - Exchange start `metadata.localRobotAvailable: true`: the widget supports local execution (sent optimistically;
 *   Robot.js loads lazily on first tool use). The server uses this to know it may send eligible process tools here.
 * - startToolCall `metaData.localExecution` (on a client-side tool call): the process to run.
 * - Tool call meta event `{ localExecution: { fallback: true, reason } }`: the widget couldn't start the process,
 *   so the server runs it instead. The tool call stays open and the server's result completes it.
 */

import type { IRobotSDK } from "@uipath/robot/dist/iRobotSDK";
import type { RobotProcess } from "@uipath/robot/dist/models";

export const LOCAL_ROBOT_AVAILABLE_METADATA_KEY = "localRobotAvailable";
export const LOCAL_ROBOT_UNAVAILABLE_REASON_METADATA_KEY =
  "localRobotUnavailableReason";
export const LOCAL_EXECUTION_METADATA_KEY = "localExecution";

// Past this, a check that hasn't answered is most likely waiting on a consent prompt the user ignored.
const CONSENT_WAIT_MS = 20_000;

const LOG_PREFIX = "[local-robot]";

/** Why the widget isn't offering the local robot for an exchange. */
export type LocalRobotUnavailableReason =
  /** The page's Content Security Policy blocked the requests to Assistant (http://localhost). */
  | "csp-blocked"
  /** Assistant isn't installed or isn't running. */
  | "assistant-not-running"
  /** Still waiting on Assistant after a while, most likely on a consent prompt the user hasn't answered. */
  | "consent-timeout"
  /** The exchange started before Assistant answered. Later exchanges use the result. */
  | "still-checking"
  /** Robot.js couldn't be loaded or failed in another way. */
  | "robot-error";

/** `metaData.localExecution` on a startToolCall: which process to run. */
export interface LocalExecutionRequest {
  releaseKey: string;
  processName: string;
  folderKey?: string | null;
  folderPath?: string | null;
}

export type LocalRobotRunResult =
  | { kind: "completed"; output: unknown }
  | { kind: "failed"; error: string }
  | { kind: "cancelled" }
  | { kind: "fallback"; reason: string };

type RobotModule = { UiPathRobot?: { init: () => IRobotSDK } };
export type RobotLoader = () => Promise<{ init: () => IRobotSDK }>;

/** Whether the agent has process tools that may run on the user's robot (set by the server on GET agent). */
export function hasLocalRobotTools(agent: unknown): boolean {
  return (
    !!agent &&
    typeof agent === "object" &&
    (agent as Record<string, unknown>).hasLocalRobotTools === true
  );
}

/** Reads `metaData.localExecution` from a startToolCall, or undefined when the call isn't for the local robot. */
export function readLocalExecutionRequest(
  metaData: unknown,
): LocalExecutionRequest | undefined {
  if (!metaData || typeof metaData !== "object") return undefined;
  const value = (metaData as Record<string, unknown>)[
    LOCAL_EXECUTION_METADATA_KEY
  ];
  if (!value || typeof value !== "object") return undefined;
  const { releaseKey, processName, folderKey, folderPath } = value as Record<
    string,
    unknown
  >;
  if (typeof releaseKey !== "string" || !releaseKey) return undefined;
  return {
    releaseKey,
    processName: typeof processName === "string" ? processName : "",
    folderKey: typeof folderKey === "string" ? folderKey : null,
    folderPath: typeof folderPath === "string" ? folderPath : null,
  };
}

/** The tool call meta event asking the server to run the tool instead. */
export function localExecutionFallbackEvent(reason: string) {
  return { [LOCAL_EXECUTION_METADATA_KEY]: { fallback: true, reason } };
}

// Robot.js is CommonJS; bundlers expose its export either directly or under `default`.
const loadRobotJs: RobotLoader = async () => {
  const mod = (await import("@uipath/robot")) as RobotModule & {
    default?: RobotModule;
  };
  const robot = mod.UiPathRobot ?? mod.default?.UiPathRobot;
  if (!robot) throw new Error("Robot.js didn't export UiPathRobot");
  return robot;
};

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function isLocalhost(url: string): boolean {
  try {
    const { hostname } = new URL(url);
    return hostname === "localhost" || hostname === "127.0.0.1";
  } catch {
    return false;
  }
}

/**
 * One per agent load. Checks once whether Assistant answers, runs processes for tool calls, and stops them when
 * the user stops the response.
 */
export class LocalRobotHandler {
  private _robot: IRobotSDK | null = null;
  private _processes: RobotProcess[] | null = null;
  private _failure: LocalRobotUnavailableReason | null = null;
  private _check: Promise<boolean> | null = null;
  private _checkStartedAt = 0;
  private _cspBlocked = false;
  private _assistantMissing = false;
  private _disposed = false;
  // Set by stopAll so that run() aborts if Stop fires while it's awaiting the check or process lookup.
  // Reset at the start of each run so the next exchange can use the robot again.
  private _cancelled = false;
  // Local jobs still running, so Stop can cancel them; and the ones Stop cancelled.
  private readonly _running = new Set<RobotProcess>();
  private readonly _stopped = new WeakSet<RobotProcess>();

  constructor(private readonly _loadRobot: RobotLoader = loadRobotJs) {}

  /**
   * Starts the check once. Robot.js shows its own consent prompt the first time a site connects. The check
   * stays open until Assistant answers, so a prompt accepted late still makes the robot available to later
   * exchanges.
   */
  public check(): Promise<boolean> {
    this._check ??= this._runCheck();
    return this._check;
  }

  /** Waits up to `timeoutMs` for the check, so an exchange can say whether the robot is available. */
  public async waitForCheck(timeoutMs: number): Promise<boolean> {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const timeout = new Promise<boolean>((resolve) => {
      timer = setTimeout(() => resolve(false), timeoutMs);
    });
    try {
      return await Promise.race([this.check(), timeout]);
    } finally {
      clearTimeout(timer);
    }
  }

  public get isAvailable(): boolean {
    return this._processes !== null;
  }

  /** Why the robot isn't available, or null when it is. */
  public get unavailableReason(): LocalRobotUnavailableReason | null {
    if (this.isAvailable) return null;
    // A CSP block also makes Robot.js report missing components, so check it first.
    if (this._cspBlocked) return "csp-blocked";
    if (this._failure) return this._failure;
    return this._checkStartedAt > 0 &&
      Date.now() - this._checkStartedAt >= CONSENT_WAIT_MS
      ? "consent-timeout"
      : "still-checking";
  }

  /** Exchange start metadata for an agent with local robot tools. */
  public exchangeMetadata(): Record<string, string | boolean> {
    this._cancelled = false;
    const reason = this.unavailableReason;
    return reason
      ? { [LOCAL_ROBOT_UNAVAILABLE_REASON_METADATA_KEY]: reason }
      : { [LOCAL_ROBOT_AVAILABLE_METADATA_KEY]: true };
  }

  /** Runs the process for a tool call, or asks for a server fallback when it can't start it here. */
  public async run(
    request: LocalExecutionRequest,
    input: Record<string, unknown>,
  ): Promise<LocalRobotRunResult> {
    // Lazy init: load Robot.js and check for Assistant on first use, so the consent prompt only
    // fires when a local robot tool is actually invoked — not on agent load.
    if (!this.isAvailable) {
      const available = await this.waitForCheck(CONSENT_WAIT_MS);
      if (this._disposed || this._cancelled) return { kind: "cancelled" };
      if (!available) return { kind: "fallback", reason: "robot-unavailable" };
    }

    const process = await this._findProcess(request.releaseKey);
    if (this._disposed || this._cancelled) return { kind: "cancelled" };
    if (!process) return { kind: "fallback", reason: "process-not-visible" };

    this._running.add(process);
    this._stopped.delete(process);
    // Once Assistant reports a status the job has started, so a later failure must not run it again on the server.
    let started = false;
    try {
      const job = process.start(input);
      job.onStatus((status: unknown) => {
        started = true;
        console.info(`${LOG_PREFIX} ${process.name}: ${String(status)}`);
      });
      return { kind: "completed", output: await job };
    } catch (error) {
      if (this._stopped.has(process)) return { kind: "cancelled" };
      if (this._assistantMissing && !started) {
        return { kind: "fallback", reason: "assistant-disconnected" };
      }
      return { kind: "failed", error: errorMessage(error) };
    } finally {
      this._running.delete(process);
    }
  }

  /** Stops every local job still running, e.g. when the user presses Stop or leaves the widget. */
  public async stopAll(): Promise<void> {
    this._cancelled = true;
    const robot = this._robot;
    const running = [...this._running];
    if (!robot || running.length === 0) return;
    console.info(
      `${LOG_PREFIX} Stopping ${running.length} local job(s)`,
      running.map((p) => p.name),
    );
    await Promise.all(
      running.map(async (process) => {
        this._stopped.add(process);
        try {
          await robot.stopProcess(process);
        } catch (error) {
          console.warn(`${LOG_PREFIX} Couldn't stop ${process.name}`, error);
        }
      }),
    );
  }

  /** Stops running jobs and removes the page listener. */
  public dispose(): void {
    if (this._disposed) return;
    this._disposed = true;
    void this.stopAll();
    if (typeof document !== "undefined") {
      document.removeEventListener(
        "securitypolicyviolation",
        this._onSecurityPolicyViolation,
      );
    }
  }

  private async _runCheck(): Promise<boolean> {
    this._checkStartedAt = Date.now();
    // Requests to Assistant go to http://localhost. A CSP without it blocks them; report-only policies only log.
    if (typeof document !== "undefined") {
      document.addEventListener(
        "securitypolicyviolation",
        this._onSecurityPolicyViolation,
      );
    }
    try {
      const robotJs = await this._loadRobot();
      if (this._disposed) return false;
      const robot = robotJs.init();
      // Without a handler, Robot.js shows a blocking "UiPath Assistant is required" overlay. Here a missing
      // Assistant just means the tools run on the server.
      robot.on("missing-components", () => {
        this._assistantMissing = true;
        console.info(
          `${LOG_PREFIX} Assistant isn't running or isn't installed; tools will run on the server`,
        );
      });
      this._robot = robot;
      const processes = await robot.getProcesses();
      if (this._disposed) return false;
      this._processes = processes;
      this._failure = null;
      console.info(
        `${LOG_PREFIX} Assistant reachable, ${processes.length} processes`,
      );
      return true;
    } catch (error) {
      this._failure = this._assistantMissing
        ? "assistant-not-running"
        : "robot-error";
      console.info(
        `${LOG_PREFIX} No local robot (${this.unavailableReason})`,
        error,
      );
      return false;
    }
  }

  private readonly _onSecurityPolicyViolation = (
    event: SecurityPolicyViolationEvent,
  ) => {
    if (event.disposition !== "enforce" || !isLocalhost(event.blockedURI)) {
      return;
    }
    if (!this._cspBlocked) {
      console.warn(
        `${LOG_PREFIX} The page's Content Security Policy (${event.effectiveDirective}) blocked UiPath Assistant at ${event.blockedURI}; tools will run on the server`,
      );
    }
    this._cspBlocked = true;
  };

  /** Finds the process by release key, refreshing the list once in case it was added since the check. */
  private async _findProcess(
    releaseKey: string,
  ): Promise<RobotProcess | undefined> {
    const key = releaseKey.toLowerCase();
    const match = (processes: RobotProcess[] | null) =>
      processes?.find((p) => String(p.id).toLowerCase() === key);

    const cached = match(this._processes);
    if (cached || !this._robot) return cached;
    try {
      this._processes = await this._robot.getProcesses();
    } catch (error) {
      console.info(`${LOG_PREFIX} Couldn't refresh the process list`, error);
      return undefined;
    }
    return match(this._processes);
  }
}
