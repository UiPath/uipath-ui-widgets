import { afterEach, describe, expect, it, vi } from "vitest";
import {
  hasLocalRobotTools,
  localExecutionFallbackEvent,
  LocalRobotHandler,
  readLocalExecutionRequest,
} from "../utils/localRobot";

const RELEASE_KEY = "AAAA-1111";

type Deferred<T> = {
  promise: Promise<T>;
  resolve: (value: T) => void;
  reject: (reason: unknown) => void;
};

function deferred<T>(): Deferred<T> {
  let resolve!: (value: T) => void;
  let reject!: (reason: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

/** A Robot.js job: a promise with `onStatus`, settled by the test. */
function fakeJob() {
  const result = deferred<unknown>();
  let statusHandler: ((status: unknown) => void) | undefined;
  const job = Object.assign(result.promise, {
    onStatus: vi.fn((handler: (status: unknown) => void) => {
      statusHandler = handler;
      return job;
    }),
  });
  return {
    job,
    status: (status: string) => statusHandler?.(status),
    complete: result.resolve,
    fail: result.reject,
  };
}

function fakeProcess(id = RELEASE_KEY.toLowerCase(), name = "Save Note") {
  const jobs: ReturnType<typeof fakeJob>[] = [];
  return {
    id,
    name,
    description: undefined,
    install: vi.fn(),
    jobs,
    start: vi.fn(() => {
      const job = fakeJob();
      jobs.push(job);
      return job.job;
    }),
  };
}

function fakeRobot(getProcesses: () => Promise<unknown[]>) {
  const handlers = new Map<string, () => void>();
  const robot = {
    settings: {},
    init: vi.fn(),
    startJob: vi.fn(),
    installProcess: vi.fn(),
    on: vi.fn((event: string, handler: () => void) => {
      handlers.set(event, handler);
    }),
    getProcesses: vi.fn(getProcesses),
    stopProcess: vi.fn().mockResolvedValue(undefined),
  };
  return { robot, emit: (event: string) => handlers.get(event)?.() };
}

function handlerFor(robot: ReturnType<typeof fakeRobot>["robot"]) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const loader = vi.fn(async () => ({ init: () => robot as any }));
  return { handler: new LocalRobotHandler(loader), loader };
}

function cspViolation(blockedURI: string, disposition = "enforce") {
  const event = new Event("securitypolicyviolation");
  Object.assign(event, {
    blockedURI,
    disposition,
    effectiveDirective: "connect-src",
  });
  document.dispatchEvent(event);
}

const request = {
  releaseKey: RELEASE_KEY,
  processName: "Save Note",
  folderKey: null,
  folderPath: null,
};

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("hasLocalRobotTools", () => {
  it("is true only when the agent says so", () => {
    expect(hasLocalRobotTools({ hasLocalRobotTools: true })).toBe(true);
    expect(hasLocalRobotTools({ hasLocalRobotTools: false })).toBe(false);
    expect(hasLocalRobotTools({ hasLocalRobotTools: "true" })).toBe(false);
    expect(hasLocalRobotTools({})).toBe(false);
    expect(hasLocalRobotTools(undefined)).toBe(false);
  });
});

describe("readLocalExecutionRequest", () => {
  it("reads the process to run", () => {
    expect(
      readLocalExecutionRequest({
        localExecution: {
          releaseKey: RELEASE_KEY,
          processName: "Save Note",
          folderKey: "f-1",
          folderPath: "Shared",
        },
      }),
    ).toEqual({
      releaseKey: RELEASE_KEY,
      processName: "Save Note",
      folderKey: "f-1",
      folderPath: "Shared",
    });
  });

  it("ignores calls that aren't for the local robot", () => {
    expect(readLocalExecutionRequest(undefined)).toBeUndefined();
    expect(readLocalExecutionRequest({})).toBeUndefined();
    expect(
      readLocalExecutionRequest({ localExecution: { processName: "x" } }),
    ).toBeUndefined();
    expect(
      readLocalExecutionRequest({ localExecution: { releaseKey: "" } }),
    ).toBeUndefined();
  });
});

describe("localExecutionFallbackEvent", () => {
  it("builds the tool call meta event", () => {
    expect(localExecutionFallbackEvent("process-not-visible")).toEqual({
      localExecution: { fallback: true, reason: "process-not-visible" },
    });
  });
});

describe("LocalRobotHandler check", () => {
  it("reports the robot when Assistant answers, loading Robot.js once", async () => {
    const { robot } = fakeRobot(async () => [fakeProcess()]);
    const { handler, loader } = handlerFor(robot);

    await expect(handler.check()).resolves.toBe(true);
    await handler.check();

    expect(loader).toHaveBeenCalledTimes(1);
    expect(robot.getProcesses).toHaveBeenCalledTimes(1);
    expect(handler.unavailableReason).toBeNull();
    expect(handler.exchangeMetadata()).toEqual({ localRobotAvailable: true });
  });

  it("handles missing components itself, so Robot.js doesn't show its overlay", async () => {
    const { robot } = fakeRobot(async () => []);
    const { handler } = handlerFor(robot);

    await handler.check();

    expect(robot.on).toHaveBeenCalledWith(
      "missing-components",
      expect.any(Function),
    );
  });

  it("reports Assistant not running", async () => {
    const fake = fakeRobot(async () => {
      fake.emit("missing-components");
      throw new Error("500 - Robot Service down");
    });
    const { handler } = handlerFor(fake.robot);

    await expect(handler.check()).resolves.toBe(false);
    expect(handler.exchangeMetadata()).toEqual({
      localRobotUnavailableReason: "assistant-not-running",
    });
  });

  it("reports a CSP block ahead of the missing components it causes", async () => {
    const fake = fakeRobot(async () => {
      cspViolation("http://localhost:2323/RobotProcesses");
      fake.emit("missing-components");
      throw new Error("Failed to fetch");
    });
    const { handler } = handlerFor(fake.robot);

    await handler.check();

    expect(handler.unavailableReason).toBe("csp-blocked");
    handler.dispose();
  });

  it("ignores report-only and non-localhost CSP violations", async () => {
    const fake = fakeRobot(async () => {
      cspViolation("http://localhost:2323/RobotProcesses", "report");
      cspViolation("https://example.com/script.js");
      fake.emit("missing-components");
      throw new Error("500 - Robot Service down");
    });
    const { handler } = handlerFor(fake.robot);

    await handler.check();

    expect(handler.unavailableReason).toBe("assistant-not-running");
    handler.dispose();
  });

  it("reports a Robot.js load failure", async () => {
    const handler = new LocalRobotHandler(async () => {
      throw new Error("chunk failed");
    });

    await expect(handler.check()).resolves.toBe(false);
    expect(handler.unavailableReason).toBe("robot-error");
  });

  it("says it's still checking, then waiting on consent, and picks up a late consent", async () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "Date"] });
    const processes = deferred<unknown[]>();
    const { robot } = fakeRobot(() => processes.promise);
    const { handler } = handlerFor(robot);

    const wait = handler.waitForCheck(3_000);
    await vi.advanceTimersByTimeAsync(3_000);
    await expect(wait).resolves.toBe(false);
    expect(handler.unavailableReason).toBe("still-checking");

    await vi.advanceTimersByTimeAsync(20_000);
    expect(handler.unavailableReason).toBe("consent-timeout");

    processes.resolve([fakeProcess()]);
    await vi.advanceTimersByTimeAsync(0);
    expect(handler.isAvailable).toBe(true);
    expect(handler.exchangeMetadata()).toEqual({ localRobotAvailable: true });
  });
});

describe("LocalRobotHandler run", () => {
  async function availableHandler(processes: unknown[]) {
    const fake = fakeRobot(async () => processes);
    const { handler } = handlerFor(fake.robot);
    await handler.check();
    return { handler, ...fake };
  }

  it("lazy-inits Robot.js on first run, so the consent prompt fires on tool use not agent load", async () => {
    const process = fakeProcess();
    const fake = fakeRobot(async () => [process]);
    const { handler, loader } = handlerFor(fake.robot);

    // No check() called — run() should trigger it lazily
    expect(loader).not.toHaveBeenCalled();
    const run = handler.run(request, { note: "lazy" });
    await vi.waitFor(() => expect(process.jobs).toHaveLength(1));
    process.jobs[0].complete({ saved: true });

    await expect(run).resolves.toEqual({
      kind: "completed",
      output: { saved: true },
    });
    expect(loader).toHaveBeenCalledTimes(1);
  });

  it("runs the process matching the release key, ignoring case, and returns its output", async () => {
    const process = fakeProcess();
    const { handler } = await availableHandler([process]);

    const run = handler.run(request, { note: "hi" });
    await vi.waitFor(() => expect(process.jobs).toHaveLength(1));
    process.jobs[0].complete({ saved: true });

    await expect(run).resolves.toEqual({
      kind: "completed",
      output: { saved: true },
    });
    expect(process.start).toHaveBeenCalledWith({ note: "hi" });
  });

  it("returns a failure when the job fails after starting", async () => {
    const process = fakeProcess();
    const { handler } = await availableHandler([process]);

    const run = handler.run(request, {});
    await vi.waitFor(() => expect(process.jobs).toHaveLength(1));
    process.jobs[0].status("Running");
    process.jobs[0].fail(new Error("Selector not found"));

    await expect(run).resolves.toEqual({
      kind: "failed",
      error: "Selector not found",
    });
  });

  it("falls back when the robot isn't available", async () => {
    const handler = new LocalRobotHandler(async () => {
      throw new Error("chunk failed");
    });
    await handler.check();

    await expect(handler.run(request, {})).resolves.toEqual({
      kind: "fallback",
      reason: "robot-unavailable",
    });
  });

  it("refreshes the process list once, then falls back when the process isn't there", async () => {
    const { handler, robot } = await availableHandler([
      fakeProcess("other-key"),
    ]);

    await expect(handler.run(request, {})).resolves.toEqual({
      kind: "fallback",
      reason: "process-not-visible",
    });
    expect(robot.getProcesses).toHaveBeenCalledTimes(2);
  });

  it("finds a process added since the check", async () => {
    const process = fakeProcess();
    const { handler, robot } = await availableHandler([]);
    robot.getProcesses.mockResolvedValueOnce([process]);

    const run = handler.run(request, {});
    await vi.waitFor(() => expect(process.jobs).toHaveLength(1));
    process.jobs[0].complete({});

    await expect(run).resolves.toEqual({ kind: "completed", output: {} });
  });

  it("returns cancelled for a job Stop cancelled", async () => {
    const process = fakeProcess();
    const { handler, robot } = await availableHandler([process]);

    const run = handler.run(request, {});
    await vi.waitFor(() => expect(process.jobs).toHaveLength(1));
    await handler.stopAll();
    process.jobs[0].fail(new Error("stopped"));

    await expect(run).resolves.toEqual({ kind: "cancelled" });
    expect(robot.stopProcess).toHaveBeenCalledWith(process);
  });

  it("falls back when Assistant disconnects before the job starts", async () => {
    const process = fakeProcess();
    const { handler, emit } = await availableHandler([process]);

    const run = handler.run(request, {});
    await vi.waitFor(() => expect(process.jobs).toHaveLength(1));
    emit("missing-components");
    process.jobs[0].fail(new Error("500 - Robot Service down"));

    await expect(run).resolves.toEqual({
      kind: "fallback",
      reason: "assistant-disconnected",
    });
  });

  it("doesn't run a started job again on the server when Assistant disconnects", async () => {
    const process = fakeProcess();
    const { handler, emit } = await availableHandler([process]);

    const run = handler.run(request, {});
    await vi.waitFor(() => expect(process.jobs).toHaveLength(1));
    process.jobs[0].status("Running");
    emit("missing-components");
    process.jobs[0].fail(new Error("500 - Robot Service down"));

    await expect(run).resolves.toMatchObject({ kind: "failed" });
  });

  it("stops running jobs on dispose", async () => {
    const process = fakeProcess();
    const { handler, robot } = await availableHandler([process]);

    void handler.run(request, {});
    await vi.waitFor(() => expect(process.jobs).toHaveLength(1));
    handler.dispose();

    expect(robot.stopProcess).toHaveBeenCalledWith(process);
  });
});
