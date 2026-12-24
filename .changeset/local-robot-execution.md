---
"@uipath/ui-widgets-conversational-agent-chat": minor
---

Run a conversational agent's process tools on the user's own robot (UiPath Assistant), with the server as the fallback.

The widget uses the TS SDK's local robot helper (`enableLocalRobot` from `@uipath/uipath-typescript/local-robot`, which needs the SDK release that adds that subpath). Only agents whose GET response has `hasLocalRobotTools` use it. Each exchange starts through the helper, which sends `localRobotAvailable: true` when Assistant is running. For tool calls the server sends with `localExecution`, the helper runs the process on the robot and ends the call; the widget skips the client-side tool form and completes the call's card from the end the helper reports. When the process can't start locally, the call ends with `localExecutionUnavailable` and an error card, and the server runs the tool in a separate tool call with its own card.

Stop cancels the active exchange's open client-side tool forms, then ends the exchange through the helper, which cancels its local robot tool calls and stops their jobs first. A send stopped, or whose conversation was left, while its exchange was still starting sends nothing. The helper is disposed when the session ends.
