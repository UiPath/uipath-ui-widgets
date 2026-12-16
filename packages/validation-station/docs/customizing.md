# Customizing the component further

> **Note:** Start with the [package README](https://github.com/UiPath/uipath-ui-widgets/tree/develop/packages/validation-station#readme) for install, hosting and a working Coded Action App.

## The confidence popover

Hovering a value's confidence indicator opens a popover. You can restyle it, or replace it with your own.

### Restyling it

Set these custom properties on the element: `--ui-hover-popover-padding`, `--ui-hover-popover-shadow`, `--ui-hover-popover-radius` and `--ui-hover-popover-background`.

```css
ui-du-validation-station-standalone-wc-element {
  --ui-hover-popover-radius: 8px;
}
```

### Rendering your own

`onWcMessage` receives an `IVsWcMessage`, discriminated on `type`: `indicator-overlay-show` carries the value's confidence, thresholds, confirmation and broken-rule state (`IVsIndicatorOverlayContext`) plus the trigger's viewport rect to position against, and `indicator-overlay-hide` closes it. Hide the built-in popover with CSS, then render your own:

```css
ui-du-validation-station-standalone-wc-element::part(indicator-overlay) {
  display: none;
}
```

```tsx
<ValidationStation
  sdk={sdk}
  data={data}
  onWcMessage={(message) => {
    if (message.type === "indicator-overlay-show") showPopover(message.context);
    else hidePopover();
  }}
/>
```

`FieldsForm`, `TableEditor` and `BusinessRulesPanel` take `onWcMessage` too.
