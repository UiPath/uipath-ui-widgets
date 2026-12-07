---
"@uipath/ui-widgets-conversational-agent-chat": minor
---

Run an agent's RPA process tools on the user's own robot (UiPath Assistant) through Robot.js, falling back to the server when the widget can't run them there.

Only agents whose GET response has `hasLocalRobotTools` load Robot.js (a dynamic import of the new `@uipath/robot` dependency). The widget checks for Assistant on agent load, tells the server on each exchange start whether the robot is available or why not, runs process tool calls the server sends with `metaData.localExecution`, and stops local jobs on Stop. When it can't start a process, it sends a tool call meta event so the server runs it instead, and the tool call card stays open for the server's result.
