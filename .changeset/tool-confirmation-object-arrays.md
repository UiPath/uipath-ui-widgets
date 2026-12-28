---
"@uipath/ui-widgets-conversational-agent-chat": patch
---

Support lists of objects in the schema form.

`ArrayField` rendered every item as a text chip, so an object item made React throw and the "Require confirmation" card stayed blank. Each item in a list of objects (or a list of lists) now gets its own fields, with buttons to add and remove items. This also applies to agent inputs and settings, which share the form.
