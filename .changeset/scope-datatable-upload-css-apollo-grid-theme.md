---
"@uipath/ui-widgets-datatable": patch
"@uipath/ui-widgets-multi-file-upload": patch
---

Stop the datatable and multi-file-upload stylesheets restyling the host app, and make the datatable grid follow the Apollo theme (APPS-38710).

Both widgets shipped their compiled Tailwind output unlayered and unscoped, so the preflight reset, utilities and theme tokens overrode a host app's own styles document-wide (lost padding, borders and button colours in an Apollo Wind host). Their stylesheets are now confined to the widget root by the shared `postcss-scope-selectors` plugin:

- multi-file-upload is scoped to `.uipath-multi-file-upload`.
- datatable is scoped to `:where(.uipath-datatable-container)`. ag-Grid styles its own DOM with zero-specificity `:where()` rules, so a plain class scope would let the reset outrank them (no borders, checkboxes or cell padding). The plugin now accepts a `:where(...)` root, which isolates the host while keeping the widget's original cascade.

Datatable changes that follow from the scoping:

- Dialog and Select overlays now portal inside the widget root (`PortalContainerProvider`) instead of `document.body`, and the loading and error states render inside the root. `@uipath/apollo-wind` floor is raised to `^2.80.1` for the provider.
- The grid theme is built from Apollo tokens (`themeQuartz.withParams`), so the grid, its header and the detail panel follow the active `light` / `dark` class instead of staying light.
- The page-size picker is no longer blank when `pageSize` is not one of ag-Grid's default options; the configured size is added to the list.
