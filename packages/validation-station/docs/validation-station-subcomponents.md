# Validation Station Subcomponents (Composition)

The **compact subcomponents** are the individual panels of the Document Understanding Validation Station, exposed as separate React elements you lay out yourself: `DocumentViewer`, `CompactFieldsForm`, `CompactTableEditor`, `CompactBusinessRules`, `CompactDocTypeField`. Use them to build a **custom document-review layout** instead of the single all-in-one `ValidationStation`.

Package: [`@uipath/ui-widgets-validation-station`](https://www.npmjs.com/package/@uipath/ui-widgets-validation-station). They render the **same** underlying web component as the monolith (`@uipath/du-validation-station-wc`) — so all install/build/auth plumbing is identical; only the composition responsibilities are new. Full prop surface lives in the package README — this file covers the composition steps that are easy to get wrong.

## When to Use

- User wants a **custom-laid-out** document-review UI: e.g. viewer on the left, a separate fields form, a standalone business-rules panel, a doc-type selector, and a table editor — arranged in the host's own grid, side panels, tabs, or resizable splits.
- User wants panels to **cross-link** (selecting a field highlights it in the viewer; a rule click focuses the offending field) without wiring that themselves.
- User wants to embed **one or two** panels only (e.g. a fields form next to the viewer).

For a viewer on its own — a read-only preview with no fields form linked through `instanceId` — use `DocumentViewer` from [`@uipath/ui-widgets-document-viewer`](https://github.com/UiPath/uipath-ui-widgets/tree/develop/packages/document-viewer) instead.

If the user just wants the standard, self-contained review screen, use the monolithic `ValidationStation` — do **not** hand-compose the subcomponents to reproduce it. And do **not** rebuild any of these panels (PDF viewer, field editor, table editor, rules) from scratch.

## Critical Rules

1. **Fetch artifacts once, in the parent — never per subcomponent.** Call `useDuDocumentArtifacts(sdk, data)` — or `useProcessedDocumentArtifacts(sdk, processedDocument)` for a Flow document — once and pass the resulting `artifacts` to every panel. Each subcomponent _can_ self-fetch if given `sdk` + `data` (or `sdk` + `processedDocument`), but composing N self-fetching panels fetches the same document N times. Pre-fetch, then hand down `artifacts`. The monolithic `ValidationStation` takes the same `artifacts` / `documentId` pair, so a host that already holds the artifacts (or keeps them somewhere other than a bucket) can feed the all-in-one widget directly — see the package README's _Data sources_ section.
2. **Give every subcomponent the same `instanceId`.** That is what makes them share one store and mirror each other's selection/edits/document-type. Different (or missing) `instanceId` → isolated stores → no cross-linking. It is immutable once mounted — set it before render, don't change it.
3. **Set `persistent={false}` for a static layout.** The panels live in a fixed grid and are never re-parented, so they don't need the portal-survival path. Leaving `persistent` on makes React StrictMode's throwaway unmount call `forceDestroy()`, tearing down the Angular element so it never re-renders (blank panel). Only set `persistent={true}` if a panel is genuinely moved across the DOM (e.g. into a portal / tab that unmounts).
4. **Only `CompactFieldsForm` persists.** Other panels may still be _editable_ — `CompactTableEditor` edits cells/rows, `CompactDocTypeField` changes the type — but none write to Orchestrator. Those edits land in the shared store and are committed when the user saves through the form. Submit / save-as-draft / report-exception all flow through `CompactFieldsForm` — it is the only panel that saves with `sdk` + `data` (or `sdk` + `processedDocument`).
5. **Avoid duplicate surfaces.** If you render standalone `CompactBusinessRules` and/or `CompactDocTypeField` panels, tell the form to drop its built-in ones via `options={{ hideBusinessRules: true, hideDocumentTypeField: true }}` — otherwise the field appears twice.
6. **Save-as-draft needs a flag.** Set `options={{ emitDtoStateChanges: true }}` on `CompactFieldsForm` or the save-as-draft flow (and `onSaveAsDraft`) never fires.

## Install

```bash
npm install @uipath/ui-widgets-validation-station
```

## The Subcomponents

| Component              | Purpose                                 | Editable?         | Owns save flow? | Key extra props                                                            |
| ---------------------- | --------------------------------------- | ----------------- | --------------- | -------------------------------------------------------------------------- |
| `DocumentViewer` ⚠️    | PDF/text viewer with bounding boxes     | No (read-only)    | No              | `onTokensSelect`, `onCurrentPageChange`, `goToPage`                        |
| `CompactFieldsForm`    | Extraction-fields editor + save actions | Yes (fields)      | **Yes**         | `sdk`, `data`, `options`, `onSubmit`, `onSaveAsDraft`, `onReportException` |
| `CompactTableEditor`   | Line-items / table-field editor         | Yes (cells, rows) | No              | `onClosed`, `isTableSelectionEnabled`                                      |
| `CompactBusinessRules` | Evaluated business-rules panel          | No (read-only)    | No              | `onBusinessRuleClick`, `onBusinessRulesToggle`                             |
| `CompactDocTypeField`  | Document-type selector                  | Yes (doc-type)    | No              | `onDocumentTypeChanged`, `onPanelOpenChange`                               |

> **Warning: `DocumentViewer` is deprecated.** `@uipath/du-validation-station-wc` `1.0.0-rc.5` deprecates the element it wraps in favour of `@uipath/du-document-viewer-wc`. Keep using it only to link the viewer to the other subcomponents through `instanceId`, which the new viewer cannot do yet. It will be removed when the web component drops the element.

> **"Editable?" vs "Owns save flow?" — they are different questions.** _Editable_ means the panel lets the user change data in place (edit fields, edit table cells/rows, pick a document type). _Owns save flow_ means the panel writes back to Orchestrator — it takes `sdk` + `data` and exposes submit / save-as-draft / report-exception. Only `CompactFieldsForm` does the latter. Every panel sharing the same `instanceId` mutates **one shared store**, so edits made in `CompactTableEditor` (or `CompactDocTypeField`) are committed when the user saves **through `CompactFieldsForm`** — the table editor deliberately has no save button of its own. It signals its changes via `onDirtyChange` / `onFieldValueChanged` / `onExtractionResultChanged`.

**Shared props** (every subcomponent — `IxpCapableSubcomponentCommonProps` on `CompactFieldsForm`, `CompactTableEditor` and `DocumentViewer`; `SubcomponentCommonProps` on the Document Understanding-only `CompactBusinessRules` and `CompactDocTypeField`):

| Prop                  | Required          | Notes                                                                                                                                                                                                                                                                                   |
| --------------------- | ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `artifacts`           | Yes\*             | Pre-fetched `DuDocumentArtifacts` from `useDuDocumentArtifacts`, or `IxpDocumentArtifacts` from `useProcessedDocumentArtifacts` (IXP-capable panels only). \*Omit only if you deliberately let this one panel self-fetch (then pass `sdk`+`data` or `sdk`+`processedDocument` instead). |
| `documentId`          | No                | Falls back to `data.DocumentId`, else `processedDocument.metadata.pipelineRunId`. Pass it in pre-fetched mode where there's neither.                                                                                                                                                    |
| `instanceId`          | Yes (for linking) | Same value across panels → shared store. Omit for an isolated panel.                                                                                                                                                                                                                    |
| `theme`               | No                | `DuTheme`: `'light' \| 'dark' \| 'light-hc' \| 'dark-hc' \| 'future-light' \| 'future-dark'`. Keep in sync with body class.                                                                                                                                                             |
| `language`            | No                | `ValidationStationLanguage` enum from the package.                                                                                                                                                                                                                                      |
| `persistent`          | No                | Default `false`. Keep `false` for static grids (see Critical Rule 3).                                                                                                                                                                                                                   |
| `isReadonly`          | No                | `true` for an audit/read-only view.                                                                                                                                                                                                                                                     |
| `style` / `className` | No                | The viewer usually wants `style={{ height: '100%' }}`.                                                                                                                                                                                                                                  |

## Composition Pattern (worked example)

A web app that lists DU validation tasks and opens each one in a custom five-panel review workspace. Two layers: a **task hook** (list → hydrate → mutations) and a **workspace** (pre-fetch once → lay out the panels sharing one `instanceId`).

### 1. Task hook — list, hydrate, mutate

```tsx
// useReviewTasks.ts
import { useCallback, useEffect, useState } from "react";
import type {
  CompactFieldsFormProps,
  SaveValidatedDataResult,
} from "@uipath/ui-widgets-validation-station";
import type { UiPath } from "@uipath/uipath-typescript/core";
import { OrchestratorDuModule } from "@uipath/uipath-typescript/orchestrator-du-module";
import { Tasks, TaskType } from "@uipath/uipath-typescript/tasks";
import type { TaskGetResponse } from "@uipath/uipath-typescript/tasks";

export function useReviewTasks(sdk: UiPath) {
  const [selectedTask, setSelectedTask] = useState<TaskGetResponse | null>(
    null,
  );
  const [notification, setNotification] = useState<{
    message: string;
    severity: "success" | "error";
  } | null>(null);

  // getAll() rows omit `data` — always hydrate the full task before rendering the panels.
  const openTask = useCallback(
    async (taskId: number, folderId: number) => {
      const task = await new Tasks(sdk).getById(
        taskId,
        { taskType: TaskType.DocumentValidation },
        folderId,
      );
      setSelectedTask(task);
    },
    [sdk],
  );

  // Submit succeeded → complete the task. The widget renders NO error UI — surface it here.
  const handleSubmit: CompactFieldsFormProps["onSubmit"] = useCallback(
    async (_request, result?: SaveValidatedDataResult) => {
      if (!result?.success)
        return setNotification({ message: "Submit failed", severity: "error" });
      if (!selectedTask) return;
      await selectedTask.complete({
        type: TaskType.DocumentValidation,
        action: "Completed",
      });
      setSelectedTask(null);
      setNotification({ message: "Document submitted", severity: "success" });
    },
    [selectedTask],
  );

  // Save-as-draft persists edits WITHOUT completing the task — leave the selection in place.
  const handleSaveAsDraft: CompactFieldsFormProps["onSaveAsDraft"] =
    useCallback((_request, result?: SaveValidatedDataResult) => {
      setNotification(
        result?.success
          ? { message: "Draft saved", severity: "success" }
          : { message: "Failed to save draft", severity: "error" },
      );
    }, []);

  // Report-as-exception makes NO API call in the widget — the host must persist it.
  const handleReportException: CompactFieldsFormProps["onReportException"] =
    useCallback(
      async (request) => {
        if (!selectedTask) return;
        const documentId = request.documentId;
        const reason = request.exceptionReport?.Reason ?? "";
        const res = await new OrchestratorDuModule(sdk).submitExceptionReport(
          selectedTask.id,
          documentId,
          reason || "Reported via review workspace",
          { folderId: selectedTask.folderId },
        );
        if (!res.IsSuccessful)
          return setNotification({
            message: "Failed to report exception",
            severity: "error",
          });
        setSelectedTask(null);
        setNotification({ message: "Exception reported", severity: "success" });
      },
      [sdk, selectedTask],
    );

  return {
    selectedTask,
    openTask,
    notification,
    handleSubmit,
    handleSaveAsDraft,
    handleReportException,
  };
}
```

### 2. Workspace — pre-fetch once, share one `instanceId`

```tsx
// ReviewWorkspace.tsx
import {
  CompactBusinessRules,
  CompactDocTypeField,
  CompactFieldsForm,
  CompactTableEditor,
  DocumentViewer,
  useDuDocumentArtifacts,
  ValidationStationLanguage,
  type CompactFieldsFormProps,
} from "@uipath/ui-widgets-validation-station";
import type { UiPath } from "@uipath/uipath-typescript/core";
import type { DuFramework } from "@uipath/uipath-typescript/document-understanding";
import type { TaskGetResponse } from "@uipath/uipath-typescript/tasks";

export function ReviewWorkspace({
  sdk,
  task,
  onSubmit,
  onSaveAsDraft,
  onReportException,
}: {
  sdk: UiPath;
  task: TaskGetResponse;
  onSubmit: CompactFieldsFormProps["onSubmit"];
  onSaveAsDraft: CompactFieldsFormProps["onSaveAsDraft"];
  onReportException: (documentId: string, reason: string) => void;
}) {
  // The payload names the bucket folder (FolderId / FolderKey) it lives in.
  const data = task.data as DuFramework.ContentValidationData;

  // FETCH ONCE. All five panels below share this result.
  const { artifacts, error } = useDuDocumentArtifacts(sdk, data);
  if (error) return <div>Failed to load document: {error}</div>;
  if (!artifacts) return <div>Loading document…</div>;

  // Props every panel shares — SAME instanceId ties them into one store.
  const shared = {
    artifacts,
    documentId: data.DocumentId,
    instanceId: `review-${data.DocumentId ?? task.id}`,
    theme: "light" as const,
    language: ValidationStationLanguage.English,
    persistent: false, // static grid — see Critical Rule 3
  };

  return (
    <div
      style={{
        display: "grid",
        height: "100%",
        gap: 8,
        gridTemplateColumns: "1.3fr 1fr",
        gridTemplateRows: "auto 1fr auto",
        gridTemplateAreas: '"viewer doctype" "viewer form" "table rules"',
      }}
    >
      <div style={{ gridArea: "viewer" }}>
        <DocumentViewer {...shared} style={{ height: "100%" }} />
      </div>

      <div style={{ gridArea: "doctype" }}>
        <CompactDocTypeField {...shared} />
      </div>

      <div style={{ gridArea: "form" }}>
        {/* hide the surfaces owned by the standalone panels below */}
        <CompactFieldsForm
          {...shared}
          sdk={sdk}
          data={data}
          options={{
            hideBusinessRules: true,
            hideDocumentTypeField: true,
            emitDtoStateChanges: true,
          }}
          onSubmit={onSubmit}
          onSaveAsDraft={onSaveAsDraft}
          onReportException={onReportException}
        />
      </div>

      <div style={{ gridArea: "table" }}>
        <CompactTableEditor {...shared} />
      </div>

      <div style={{ gridArea: "rules" }}>
        <CompactBusinessRules {...shared} />
      </div>
    </div>
  );
}
```

### 3. Wire it up

```tsx
// App.tsx (sdk from useAuth() — the app's single initialized instance)
const { sdk } = useAuth();
const t = useReviewTasks(sdk);

return (
  <>
    {/* …task list that calls t.openTask(taskId, folderId)… */}
    {t.selectedTask && (
      <ReviewWorkspace
        sdk={sdk}
        task={t.selectedTask}
        onSubmit={t.handleSubmit}
        onSaveAsDraft={t.handleSaveAsDraft}
        onReportException={t.handleReportException}
      />
    )}
    {/* render t.notification in your toast/snackbar */}
  </>
);
```

## IXP documents

`CompactFieldsForm`, `CompactTableEditor` and `DocumentViewer` take an IXP document — a Flow `processedDocument`, or `IxpDocumentArtifacts` — exactly as `ValidationStation` does. `CompactBusinessRules` and `CompactDocTypeField` do not: the web component evaluates business rules and document types for Document Understanding only, and their props reject `IxpDocumentArtifacts` at compile time.

```tsx
import {
  CompactFieldsForm,
  CompactTableEditor,
  DocumentViewer,
  useProcessedDocumentArtifacts,
  type ProcessedDocument,
  type ValidatedProcessedDocument,
} from "@uipath/ui-widgets-validation-station";
import type { UiPath } from "@uipath/uipath-typescript/core";

function FlowReview({
  sdk,
  processedDocument,
  completeTask,
}: {
  sdk: UiPath;
  processedDocument: ProcessedDocument;
  completeTask: (document?: ValidatedProcessedDocument) => void;
}) {
  // FETCH ONCE, through the Flow run that produced the document.
  const { artifacts, error } = useProcessedDocumentArtifacts(
    sdk,
    processedDocument,
  );
  if (error) return <div>Failed to load document: {error}</div>;
  if (!artifacts) return <div>Loading document…</div>;

  const shared = {
    artifacts,
    documentId: processedDocument.metadata.pipelineRunId,
    instanceId: `review-${processedDocument.metadata.pipelineRunId}-${processedDocument.metadata.spanId}`,
    persistent: false,
  };

  return (
    <>
      <DocumentViewer {...shared} style={{ height: "100%" }} />
      {/* sdk + processedDocument: the form records the review on the run */}
      <CompactFieldsForm
        {...shared}
        sdk={sdk}
        processedDocument={processedDocument}
        options={{ emitDtoStateChanges: true }}
        onSubmit={(request, result) => completeTask(result?.processedDocument)}
      />
      <CompactTableEditor {...shared} />
    </>
  );
}
```

- **Saving.** Given `sdk` + `processedDocument`, `CompactFieldsForm` records submit, draft and report-as-exception against the producing run, and passes the outcome as the callback's second argument — the same flows as `ValidationStation`; see the package README's _IXP (`ProcessedDocument`)_ section. Completing the task is still yours. With both `data` and `processedDocument`, `data` wins.
- **One representation per `instanceId`.** Panels sharing a store must all get the same document, so do not link a DU panel to an IXP one.
- **Cite with `references`.** The compact fields form and table editor have no document to locate `boundingBoxes` in, so an IXP extraction whose sources cite by `boundingBoxes` alone does not load on them, and such a prediction shows no predicted values. Extractions from current IXP models cite with `references` and load fine.
- **Events report in the document's representation.** `onExtractionResultChanged` hands back an `IXPReviewedExtraction` for an IXP document, so both panels type it as `ExtractionResult | IXPReviewedExtraction`.

## Cross-linking (free, via shared `instanceId`)

With one shared store, selection and edits propagate automatically — no host wiring:

- Select a field in `CompactFieldsForm` → it highlights in `DocumentViewer`.
- Click a rule in `CompactBusinessRules` → the offending field focuses in the form/viewer.
- Select a table field → `CompactTableEditor` opens on it.
- Change the type in `CompactDocTypeField` → the form re-extracts for the new type.

The `on*` callbacks (`onFieldValueSelected`, `onBusinessRuleClick`, `onDocumentTypeChanged`, `onTokensSelect`, …) are for the **host** to react (status bars, analytics) — they are not needed to link the panels to each other.

## Anti-patterns

- **Do not self-fetch in each panel.** Passing `sdk`+`data` to all five triggers five bucket fetches for one document. Pre-fetch once with `useDuDocumentArtifacts` (or `useProcessedDocumentArtifacts`), pass `artifacts` down.
- **Do not give panels different `instanceId`s** (or omit it) and then expect cross-linking. Same document → same `instanceId`.
- **Do not leave `persistent` at `true` in a static grid.** StrictMode's dev double-mount calls `forceDestroy()` and blanks the panel. Use `persistent={false}` unless the panel is truly re-parented.
- **Do not render duplicate surfaces.** Standalone `CompactBusinessRules`/`CompactDocTypeField` + a form that still shows its own = the field twice. Set `hideBusinessRules`/`hideDocumentTypeField`.
- **Do not compose the subcomponents to rebuild the standard station.** If the layout is just "the normal Validation Station," use `ValidationStation`.
- **Do not pass a `tasks.getAll()` row into the workspace.** Its `data` is undefined — hydrate with `tasks.getById(id, { taskType: TaskType.DocumentValidation }, folderId)` first.
- **Do not assume any panel shows an error on failure.** Submit/draft return `{ success: false, error }` with no UI; report-exception persists nothing outside a Flow document. The host owns all feedback and the exception API call (`OrchestratorDuModule.submitExceptionReport`).
- **Do not construct a second `UiPath` SDK** for the widgets. Reuse the app's authenticated instance.
