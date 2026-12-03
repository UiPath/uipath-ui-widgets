import {
  type AutopilotChatAllowedAttachments,
  AutopilotChatMode,
  type AutopilotChatRenderer,
} from "@uipath/apollo-react/material/components";
import { UiPath } from "@uipath/uipath-typescript/core";
import type { ConversationJobStartOverrides } from "@uipath/uipath-typescript/conversational-agent";
import type { InputSchema } from "./components/AgentSchemaForm/types";

// Locales with bundled translations. Values use BCP-47 casing matching Apollo's
// SupportedLocale and the portal, so a host can forward its locale verbatim.
// "keys" is a dev-debug mode that renders raw translation keys instead of resolved strings.
export type Locale =
  | "en"
  | "de"
  | "es"
  | "es-MX"
  | "fr"
  | "ja"
  | "ko"
  | "pt"
  | "pt-BR"
  | "ro"
  | "tr"
  | "zh-CN"
  | "zh-TW"
  | "keys";

// Apollo chat themes. "future-*" are Studio Web's Modern UI themes.
export type Theme =
  | "light"
  | "dark"
  | "light-hc"
  | "dark-hc"
  | "future-light"
  | "future-dark";

export interface OverrideLabels {
  title?: string;
  footerDisclaimer?: string;
  inputPlaceholder?: string;
}

export interface FirstRunExperience {
  title?: string;
  description?: string;
  suggestions?: { label: string; prompt: string }[];
}

export interface DisabledFeatures {
  attachments?: boolean;
  resize?: boolean;
  fullScreen?: boolean;
  close?: boolean;
  preview?: boolean;
  history?: boolean;
  settings?: boolean;
  newChat?: boolean;
  htmlPreview?: boolean;
  renameChat?: boolean;
  stopResponse?: boolean;
}

/** @internal */
export interface EvaluationSet {
  id: string;
  name: string;
  isDefault?: boolean;
  isDisabled?: boolean;
}
export interface ConversationalAgentChatProps {
  sdk: UiPath;
  /** ID of the agent release to chat with. Required unless `existingConversationId` is provided. */
  agentId?: number;
  /**
   * ID of the folder the agent lives in. Optional — when omitted, the widget resolves it by
   * listing agents and matching on `agentId`. Prefer passing this when known, since the fallback
   * lists all agents accessible to the SDK's scope.
   */
  folderId?: number;
  /** Allow for loading an existing conversation by ID instead of creating a new one on first message */
  existingConversationId?: string;
  /**
   * @internal
   * Debug-only override for the agent input schema. Only honored when
   * `isDebugMode` is true — the debug flow opens an empty conversation up front,
   * where the agent (and its derived schema) may not be resolvable. Passing it
   * while `isDebugMode` is false throws. In normal usage the schema is resolved
   * automatically from the agent release.
   */
  inputSchema?: InputSchema;
  /**
   * External User ID to associate with conversational agent requests.
   * Required when authenticating via an app-scoped external app (client credential grant);
   * omit for standard user tokens. Sent as the `x-uipath-external-user-id` header on HTTP
   * requests and as a query parameter on the WebSocket connection.
   */
  externalUserId?: string;
  locale?: Locale;
  theme?: Theme;
  mode?: AutopilotChatMode;
  /**
   * Apollo chat renderer. Defaults to "material"; "wind" is being evaluated.
   * @internal
   */
  renderer?: AutopilotChatRenderer;
  /**
   * Denser layout for narrow host panels (e.g. debug chats): smaller text,
   * tighter message spacing and a shorter input. Defaults to false.
   */
  compactMode?: boolean;
  readOnly?: boolean;
  overrideLabels?: OverrideLabels;
  /**
   * Host-provided first-run experience (welcome title/description and starting
   * prompts). Takes precedence over the agent's own appearance, which is used as
   * a fallback. Precedence is whole-object.
   */
  firstRunExperience?: FirstRunExperience;
  /** Override which features are disabled. Merged with defaults (fullScreen, preview, close are always disabled). */
  disabledFeatures?: DisabledFeatures;
  /**
   * File types users can attach (MIME type mapped to extensions with a leading
   * dot) and the max size in bytes. Replaces the default as a whole, so spread
   * `DEFAULT_ALLOWED_ATTACHMENTS` to extend it. Ignored when
   * `disabledFeatures.attachments` is true. Defaults to `DEFAULT_ALLOWED_ATTACHMENTS`.
   */
  allowedAttachments?: AutopilotChatAllowedAttachments;
  /**
   * Whether clicking a context-grounding citation opens a preview dialog for its
   * source document. When false, citations fall through to Apollo's default
   * handling. Defaults to true.
   */
  citationPreview?: boolean;
  /**
   * PDF/text citation preview mode. `true` (default) renders via pdfjs to a
   * <canvas> — safe inside sandboxed iframes; `false` uses the browser's native
   * viewer in an <iframe>. Images are unaffected.
   */
  usePdfJsViewer?: boolean;
  /** Optional configuration for job start behavior */
  jobStartOverrides?: ConversationJobStartOverrides;
  /** @internal */
  isDebugMode?: boolean;
  /** @internal */
  evaluationSets?: EvaluationSet[];
  /** @internal */
  addToEvalButtonLabel?: string;
  /** @internal */
  onEvaluationSetClicked?: (id: string) => void;
  /**
   * Called when the user sends a message. Used by debug-mode consumers that need to gate agent execution on the
   * first user message.
   * @internal
   */
  onUserMessageSent?: (message: { content: string }) => void;
  /**
   * Optional identifier used in UiPath logs to identify the implementing service
   * of requests. External consumers do not need to set it; the server logs
   * missing values as "unknown".
   *
   * @internal Intended for UiPath first-party surfaces.
   */
  surfaceName?: string;
  /**
   * Optional version of the implementing service of requests. Paired with
   * `surfaceName` for internal telemetry.
   *
   * @internal Intended for UiPath first-party surfaces.
   */
  surfaceVersion?: string;
}

export interface AgentSummary {
  id: number;
  name: string;
  description: string;
  folderId: number;
  /** Version of the deployed agent (e.g. "1.0.7"). Absent on draft agents. */
  processVersion?: string;
}

export interface ConversationalAgentPickerChatProps {
  sdk: UiPath;
  locale?: Locale;
  theme?: Theme;
  readOnly?: boolean;
  overrideLabels?: OverrideLabels;
  onAgentSelected?: (agent: AgentSummary) => void;
  /**
   * Called when the user sends a message. Used by debug-mode consumers that need to gate agent execution on the
   * first user message.
   * @internal
   */
  onUserMessageSent?: (message: { content: string }) => void;
  /**
   * Optional identifier used in UiPath logs to identify the implementing service
   * of requests. External consumers do not need to set it; the server logs
   * missing values as "unknown".
   *
   * @internal Intended for UiPath first-party surfaces.
   */
  surfaceName?: string;
  /**
   * Optional version of the implementing service of requests. Paired with
   * `surfaceName` for internal telemetry.
   *
   * @internal Intended for UiPath first-party surfaces.
   */
  surfaceVersion?: string;
}

export interface AgentSummary {
  id: number;
  name: string;
  description: string;
  folderId: number;
  /** Version of the deployed agent (e.g. "1.0.7"). Absent on draft agents. */
  processVersion?: string;
}

export enum MessageWidget {
  AI = "ai",
  Human = "human",
  ApolloAgentsToolCall = "apollo-agents-tool-call",
  ToolConfirmation = "apollo-cas-tool-confirmation",
  ClientSideToolInput = "apollo-cas-client-side-tool-input",
}

export interface AttachFileOutput {
  uri: string;
  name: string;
  mimeType: string;
}

export enum TelemetryEvent {
  NewChat = "CAC.NewChat",
  SendMessage = "CAC.SendMessage",
  OpenConversation = "CAC.OpenConversation",
  FileAttached = "CAC.FileAttached",
  Feedback = "CAC.Feedback",
  LoadAgents = "CAC.LoadAgents",
  SelectAgent = "CAC.SelectAgent",
}

export enum TelemetryStatus {
  Success = "CAC.Success",
  Error = "CAC.Error",
}
