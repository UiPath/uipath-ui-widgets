---
"@uipath/ui-widgets-conversational-agent-chat": minor
---

Run an agent's RPA process tools on the user's own robot (UiPath Assistant) through Robot.js, falling back to the server when the widget can't run them there.

Only agents whose GET response has `hasLocalRobotTools` use this path. Robot.js is loaded lazily on first local tool use (not on agent load), so the consent prompt only fires when needed. Each exchange sends `localRobotAvailable: true` optimistically, and the widget runs process tool calls the server sends with `metaData.localExecution`, stopping local jobs on Stop. When it can't start a process, it sends a tool call meta event so the server runs it instead, and the tool call card stays open for the server's result.
