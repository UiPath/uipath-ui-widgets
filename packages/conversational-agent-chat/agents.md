# Conversational Agent Chat - Architecture

## Overview

The Conversational Agent Chat widget provides a real-time AI chat interface built on UiPath Apollo React components and the `@uipath/uipath-typescript` SDK.

## Component Structure

### Main Component

- **ConversationalAgentChat** (`ConversationalAgentChat.tsx`) - Top-level component that orchestrates chat initialization, message streaming, file attachments, conversation history, and feedback. Uses ref-based state for non-re-render tracking (session, exchange, attachments) and useState for UI state.

### Sub-Components

- **FeedbackDialog** (`components/FeedbackDialog.tsx`) - Dialog for submitting positive/negative feedback with optional comments on agent responses.

## Data Flow

```
User Input (Text/File)
    ↓
ConversationalAgentChat
    ├→ Await the active conversation's session (joins a create still in flight)
    ├→ Start Exchange
    └→ setupExchangeHandlers()
        ├→ onMessageStart → onContentPartStart → onChunk (stream) → onContentPartEnd
        ├→ onToolCallStart → onToolCallEnd
        ├→ onErrorStart → Error UI + Telemetry
        └→ onExchangeEnd → Stop loading
```

## Streaming Architecture

1. **Session Lifecycle** - An effect starts the active conversation's `SessionStream` (`{ echo: false }`) as soon as it's active, and ends it when the conversation changes or the widget unmounts. Ended and read-only conversations get no session. A send waits for the session, and is dropped if the user switches conversation first.
2. **Exchange Flow** - Each message triggers `startExchange()` with handlers attached via `setupExchangeHandlers()`.
3. **Chunk Streaming** - Text chunks are sent to the UI immediately with `stream: true`, final complete response with `stream: false, done: true`.
4. **Tool Calls** - Displayed using `MessageWidget.ApolloAgentsToolCall` with input parameters, status, and results.

## Conversation Management

- **Create** - `startConversation()` creates it on load and on New Chat, except in debug or read-only mode, or when the agent has required inputs (the inputs form creates it on submit). Sends, attachments and settings wait for a create in flight. A failed or timed-out (30s) create shows a banner, and the next send tries again.
- **History** - Loaded paginated (20 per page, descending by `lastActivityTime`) with cursor-based pagination.
- **Switch** - Past conversations loaded by fetching all exchanges and mapping to chat messages.
- **Delete** - Removed via API, clears current conversation if active.
- **Rename** - Inline rename from the history list (on by default; opt out with `disabledFeatures.renameChat: true`). A pre-hook rejects blank names and names over 100 characters, then `agentService.conversations.updateById(id, { label, autogenerateLabel: false })` persists it so later exchanges don't overwrite it.
- **New Chat** - Leaves the active conversation (ending its session and dropping any create in flight), then creates the next one as on load.

## File Attachments

1. Files deduplicated using composite key: `{name}-{size}-{type}`.
2. Uploaded in batches of 3 via `agentService.conversations.uploadAttachment()`.
3. Supports binary, base64, and text content formats.
4. Cached in `uploadedAttachments` Map, referenced in messages via external URI.

## Feedback System

1. User clicks thumbs up/down → stored in `pendingFeedback` ref.
2. `FeedbackDialog` opens for optional comment.
3. Submitted via `conversation.exchanges.createFeedback()` with `FeedbackRating.Positive` or `Negative`.

## Local Robot (UiPath Assistant)

Process tools of a conversational agent can run on the user's own robot through Robot.js (`utils/localRobot.ts`). Only agents whose GET response has `hasLocalRobotTools` load Robot.js (a dynamic import).

1. On agent load, the widget creates a `LocalRobotHandler` but does **not** load Robot.js or check Assistant yet. Robot.js is loaded lazily on first local tool use, so the consent prompt only fires when a process tool is actually invoked — not on agent load. The widget handles `missing-components` itself, so Robot.js doesn't show its "Assistant is required" overlay.
2. Each exchange sends `metadata.localRobotAvailable: true` optimistically (no upfront check). The server uses this to know the widget supports local execution. If Robot.js can't start the process at tool-call time, the widget falls back via meta event.
3. A client-side tool call with `metaData.localExecution` runs that process on the robot instead of showing the client-side tool form, and replies with `sendToolCallEnd` (output, error or cancelled).
4. When it can't start the process there, the widget sends the tool call meta event `{ localExecution: { fallback: true, reason } }`. The tool call stays open and the server's result completes the card.
5. Stop and unmount stop local jobs still running.

## Event System

All user actions flow through `AutopilotChatService` events:

| Event                | Handler                       |
| -------------------- | ----------------------------- |
| `NewChat`            | `onNewChat()`                 |
| `Request`            | `onSendMessage()`             |
| `SetAttachments`     | `onSetAttachments()`          |
| `OpenConversation`   | `onClickOpenConversation()`   |
| `DeleteConversation` | `onClickDeleteConversation()` |
| `RenameConversation` | `onRenameConversation()`      |
| `HistoryLoadMore`    | `onHistoryLoadMore()`         |
| `Feedback`           | `onFeedback()`                |
| `StopResponse`       | `onStopResponse()`            |

## Utilities

- **utils.ts** - `createFileKey()`, `normalizeInput()`, `convertAttachmentToFile()`, `getConversationHistoryDisplayItems()`, `mapExchangesToChatMessages()`
- **utils/telemetryUtils.ts** - `trackTelemetry()` wraps SDK telemetry client with application metadata.

## Telemetry

| Event                  | Trigger                  |
| ---------------------- | ------------------------ |
| `CAC.SendMessage`      | Message sent or error    |
| `CAC.NewChat`          | New chat started         |
| `CAC.OpenConversation` | Past conversation opened |
| `CAC.FileAttached`     | Files uploaded           |
| `CAC.Feedback`         | Feedback submitted       |

## Key Dependencies

- `@uipath/apollo-react` - Chat UI components (`ApChat`, `AutopilotChatService`)
- `@uipath/apollo-wind` - Design system components (Alert, Button, Dialog)
- `@uipath/uipath-typescript` - SDK for conversational agent API
- React 19.2.0+

## Testing

Tests in `src/__tests__/` using Vitest with Testing Library:

- **ConversationalAgentChat.test.tsx** - Component integration tests covering streaming, attachments, history, feedback, error handling.
- **utils.test.ts** - Unit tests for all utility functions.
