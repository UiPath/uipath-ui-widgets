import { act } from "@testing-library/react";

/**
 * Every input the Classification Station elements take. jsdom upgrades no real
 * element, so a stub stands in: it records each assignment, as an upgraded
 * element would take it — as a property, in order. `instance-id` is not here:
 * it is an attribute.
 */
const INPUTS = [
  "documentId",
  "dom",
  "text",
  "original",
  "originalFileName",
  "docTypes",
  "classificationResults",
  "customizationInfo",
  "theme",
  "language",
  "isReadonly",
  "enableSaveAsDraft",
  "pdfSettings",
  "pageUris",
  "options",
  "save",
  "discardChanges",
];

export class StubElement extends HTMLElement {
  assigned: string[] = [];
  values: Record<string, unknown> = {};
  /** `instance-id` as it was when the element connected. */
  instanceIdAtConnect: string | null | undefined;

  connectedCallback() {
    this.instanceIdAtConnect = this.getAttribute("instance-id");
  }
}
for (const key of INPUTS) {
  Object.defineProperty(StubElement.prototype, key, {
    get(this: StubElement) {
      return this.values[key];
    },
    set(this: StubElement, value: unknown) {
      this.assigned.push(key);
      this.values[key] = value;
    },
  });
}

/** Defines `tag` and its persistent variant as stubs, once per test file. */
export function defineStubs(...tags: string[]) {
  for (const base of tags) {
    for (const tag of [
      base,
      base.replace(/-element$/, "-persistent-element"),
    ]) {
      if (!customElements.get(tag)) {
        customElements.define(tag, class extends StubElement {});
      }
    }
  }
}

export function dispatch(el: HTMLElement, type: string, detail?: unknown) {
  act(() => {
    el.dispatchEvent(new CustomEvent(type, { detail }));
  });
}

export const mockArtifacts = {
  docTypes: [{ DocumentTypeId: "invoice" }],
  classificationResults: null,
  dom: { Pages: [] },
  text: "text",
  original: "data:application/pdf;base64,AAA",
  customizationInfo: { FeatureCustomization: null },
};

export const request = {
  documentId: "doc-123",
  classification: { Classifications: [] },
  automaticClassificationResults: null,
};

/** The inputs that carry the document; `documentId` must follow all of them. */
export const DATA_INPUTS = [
  "dom",
  "text",
  "original",
  "docTypes",
  "classificationResults",
  "customizationInfo",
];
