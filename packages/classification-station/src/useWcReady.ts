import { useEffect, useState } from "react";
import { waitForWcElementReady } from "./loadClassificationStationWc.js";

function allDefined(tags: readonly string[]): boolean {
  return (
    typeof window !== "undefined" &&
    tags.every((tag) => window.customElements.get(tag) !== undefined)
  );
}

/**
 * Returns `true` once every custom element in `tags` has been defined by the
 * browser's element registry. The Classification Station elements come from the
 * bundle loaded by `configureClassificationStationWc`, so this waits for that
 * load and then for each tag to upgrade.
 *
 * Already-defined tags read as ready on the first render, so a widget mounted
 * after the bundle loaded renders its element in its first commit. The linked
 * form and viewer rely on that, and on waiting for each other's tag, to
 * connect together.
 *
 * Stays `false` if the bundle fails to load — the load error itself surfaces on
 * the promise returned by `configureClassificationStationWc`, which is where the
 * host app should handle it.
 */
export function useWcReady(...tags: string[]): boolean {
  const key = tags.join(" ");
  // The tag set the wait last completed for, so a tag change (the persistent
  // variant toggled) waits again.
  const [readyKey, setReadyKey] = useState<string | null>(null);
  const defined = allDefined(tags);

  useEffect(() => {
    if (defined) return;
    const wanted = key.split(" ");
    let cancelled = false;
    Promise.all(wanted.map((tag) => waitForWcElementReady(tag))).then(
      () => {
        if (!cancelled) setReadyKey(key);
      },
      (error: unknown) => {
        // Logged, not thrown: a rejection here would surface as an unhandled
        // promise rejection from inside an effect.
        console.error(
          `[classification-station] web component failed to load; <${wanted.join(">, <")}> will not render.`,
          error,
        );
      },
    );
    return () => {
      cancelled = true;
    };
  }, [key, defined]);

  return defined || readyKey === key;
}
