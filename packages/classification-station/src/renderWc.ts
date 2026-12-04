import type {
  ClassificationResultOf,
  CsRepresentation,
  DocTypesOf,
} from "@uipath/du-classification-station-wc";
import { createElement, type CSSProperties, type ReactElement } from "react";
import type { WcRefCallback } from "./bindWcEvents.js";
import type { CsDocumentArtifactsOf } from "./types.js";

/**
 * The classification inputs of artifacts in representation `R`, typed as the
 * element's inputs. The cast restates what `CsDocumentArtifactsOf<R>` already
 * says, which TypeScript cannot see through while `R` is unresolved.
 */
export function classificationInputs<R extends CsRepresentation>(
  artifacts: CsDocumentArtifactsOf<R>,
): {
  docTypes: DocTypesOf<R>;
  classificationResults: ClassificationResultOf<R> | null;
} {
  const { docTypes, classificationResults } = artifacts as unknown as {
    docTypes: DocTypesOf<R>;
    classificationResults: ClassificationResultOf<R> | null;
  };
  return { docTypes, classificationResults };
}

/**
 * Renders a custom element by tag name with the given (typed) JSX props and
 * ref callback.
 *
 * Rendering by string tag (rather than a computed JSX component) keeps the
 * element out of React's component identity, so its inner Angular component is
 * not torn down and recreated on every parent render. React 19 assigns the
 * props as element properties, in the order of `props`' keys.
 *
 * Unset (`undefined`) props are left out rather than assigned, so an input the
 * host did not pass keeps the element's own default (`enableTokenFeatures`
 * defaults to `true`, for one). `null` is kept: it is a value.
 */
export function renderWcElement<Props extends object>(
  tag: string,
  props: Props,
  ref: WcRefCallback,
): ReactElement {
  const defined = Object.fromEntries(
    Object.entries(props).filter(([, value]) => value !== undefined),
  );
  return createElement(tag, { ...defined, ref });
}

/**
 * Bridges React's `CSSProperties` to the `string | Record<string, string |
 * number>` shape the element JSX props declare for `style`. The two are
 * structurally the same plain map at runtime; the cast only silences the
 * nominal difference.
 */
export function wcStyle(
  style?: CSSProperties,
): Record<string, string | number> | undefined {
  return style as unknown as Record<string, string | number> | undefined;
}

/** What to render while the artifacts or the element are not ready. */
export function loadingFallback(error: string | null): ReactElement {
  return error
    ? createElement("div", null, `Failed to load document artifacts: ${error}`)
    : createElement("div", null, "Loading...");
}
