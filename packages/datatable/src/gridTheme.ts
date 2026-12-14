import { themeQuartz } from "ag-grid-community";

// Quartz is light-only out of the box. Binding its colors to the Apollo tokens
// makes the grid follow whichever Apollo theme class (`light`, `dark`, ...) is
// active on the host; ag-Grid derives its remaining shades from these.
export const apolloGridTheme = themeQuartz.withParams({
  backgroundColor: "var(--color-background)",
  foregroundColor: "var(--color-foreground)",
  borderColor: "var(--color-border-de-emp)",
  accentColor: "var(--color-primary)",
  headerBackgroundColor: "var(--color-background-secondary)",
  chromeBackgroundColor: "var(--color-background-secondary)",
  browserColorScheme: "inherit",
});
