---
"@uipath/ui-widgets-conversational-agent-chat": patch
---

Show the "Require confirmation" card when a tool's input contains a list of objects.

`ArrayField` rendered every item as a text chip, so an object item made React throw. The card is its own React root with no error boundary, so it stayed blank and the agent job kept waiting for an answer. Each item in a list of objects (or a list of lists) now gets its own fields, with buttons to add and remove items. This also applies to agent inputs and settings, which share the form.

If the form still fails to render, the card now shows the raw input and keeps Confirm and Cancel working.
