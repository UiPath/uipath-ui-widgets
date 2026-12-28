---
"@uipath/ui-widgets-conversational-agent-chat": patch
---

Show the "Require confirmation" card when a tool's input contains a list of objects.

`ArrayField` rendered every item as a text chip, so an object item made React throw. The card is its own React root with no error boundary, so it stayed blank and the agent job kept waiting for an answer. Lists of objects (and lists of lists) now use the JSON editor that untyped objects already use. This also applies to agent inputs and settings, which share the form.

If the form still fails to render, the card now shows the raw input and keeps Confirm and Cancel working.
