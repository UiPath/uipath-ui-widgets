import { useEffect, useState } from "react";

/**
 * Body-level mount for the widget's Dialog and Select overlays.
 *
 * The stylesheet is scoped to the widget root, so an overlay portaled to a bare
 * `document.body` would render unstyled. Mounting overlays inside the widget
 * would style them, but a host ancestor with a `transform` or its own stacking
 * context would then clip a dialog or let host chrome cover it. This element
 * sits on `<body>` like a normal portal and carries the root class, so the
 * scoped styles and Apollo theme tokens still reach the overlays.
 */
export const usePortalRoot = (): HTMLElement | null => {
  const [portalRoot] = useState<HTMLElement | null>(() => {
    if (typeof document === "undefined") return null;
    const element = document.createElement("div");
    element.className = "uipath-datatable-container uipath-datatable-portal";
    return element;
  });

  useEffect(() => {
    if (!portalRoot) return;
    document.body.appendChild(portalRoot);
    return () => {
      portalRoot.remove();
    };
  }, [portalRoot]);

  return portalRoot;
};
