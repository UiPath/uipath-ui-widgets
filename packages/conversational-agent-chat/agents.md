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
2. **Exchange Flow** - Each message starts an exchange through the session's local robot helper (`helper.startExchange()`, see Local Robot) with handlers attached via `setupExchangeHandlers()`.
3. **Chunk Streaming** - Text chunks are sent to the UI immediately with `stream: true`, final complete response with `stream: false, done: true`.
4. **Tool Calls** - Displayed using `MessageWidget.ApolloAgentsToolCall` with input parameters, status, and results.
5. **Exchanges Started Elsewhere** - Fetched and merged when they end.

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

Process tools of a conversational agent can run on the user's own robot through the TS SDK's local robot helper (`enableLocalRobot` from `@uipath/uipath-typescript/local-robot`). The widget doesn't talk to Assistant or Robot.js itself.

1. Each session gets a helper, `enableLocalRobot(session, { hasLocalRobotTools })`, with `hasLocalRobotTools` from the agent's GET response. For other agents it does nothing. The widget passes a logger that writes `[local-robot]` messages to the console.
2. Exchanges start through `helper.startExchange()`: the session uses `echo: false`, so the helper only sees exchanges it starts. It sends `localRobotAvailable: true` when Assistant is running.
3. The helper runs client-side tool calls that carry `localExecution` on the robot and ends them: output, error, `cancelled`, or `localExecutionUnavailable` when it can't start the process locally (the agent then runs the tool in a separate server tool call, shown like any other). The widget skips the client-side tool form for these calls and completes their card from the helper's `onToolCallEnd` option.
4. Stop cancels the active exchange's open forms, then calls `helper.endExchange(exchange)`, which cancels the exchange's open local robot calls (stopping their jobs) before ending it. Flows keep their exchange, so Stop (which fires for them only on conversation change) doesn't cancel anything. The helper is disposed when the session ends (conversation change or unmount), after the widget drops that session's cards.
5. A send whose exchange is still starting (the helper checks Assistant first) sends nothing if the user stopped it or left the conversation meanwhile: a stopped one ends the new exchange.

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
| `CAC.FetchExchange`    | Exchange fetch failed    |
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
