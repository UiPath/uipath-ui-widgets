import {
  Alert,
  Box,
  Chip,
  Grid,
  Stack,
  ToggleButton,
  ToggleButtonGroup,
} from "@mui/material";
import {
  ClassificationDocumentViewer,
  ClassificationForm,
  ClassificationStation,
  fetchClassificationProcessedDocumentArtifacts,
  fetchCsDocumentArtifacts,
  reportClassificationProcessedDocumentException,
  saveClassificationAsDraft,
  saveClassificationProcessedDocumentAsDraft,
  submitClassification,
  submitClassificationProcessedDocument,
  useClassificationProcessedDocumentArtifacts,
  useCsDocumentArtifacts,
  type CsClassificationProps,
  type CsContentValidationData,
  type CsDocumentArtifacts,
  type CsIxpDocumentArtifacts,
  type CsRepresentation,
  type CsSaveClassificationRequest,
  type ICsSaveExceptionReportRequest,
  type ProcessedDocument,
  type SaveClassificationResult,
  type SplitClassifications,
} from "@uipath/ui-widgets-classification-station";
import type { UiPath } from "@uipath/uipath-typescript/core";
import { OrchestratorDuModule } from "@uipath/uipath-typescript/orchestrator-du-module";
import { TaskType } from "@uipath/uipath-typescript/tasks";
import { useCallback, useEffect, useId, useState, type ReactNode } from "react";
import { loadClassificationStationWcOnDemand } from "../duWcLoader";
import PageHeader from "./PageHeader";
import CenteredText from "./ValidationStation/CenteredText";
import TaskQueueRail from "./ValidationStation/TaskQueueRail";
import { useDocumentValidationTasks } from "./ValidationStation/useDocumentValidationTasks";
import { useTheme } from "../theme";

interface ClassificationStationPageProps {
  uipathSdk: UiPath;
}

type Layout = "station" | "split";

/**
 * Who reads the document and records the review: the widget (`sdk` + its
 * payload), or the page (`artifacts` only, with the exported fetch and save
 * helpers).
 */
type FetchMode = "widget" | "prefetched";

const fill = { display: "block", height: "100%", minWidth: 0 } as const;

/** The callbacks either layout takes, without the data source. */
type Callbacks<R extends CsRepresentation> = Omit<
  CsClassificationProps<R>,
  "sdk" | "data" | "processedDocument" | "artifacts" | "documentId"
>;

/**
 * The viewer on the left, the form on the right. The row is held to the
 * available height, so a panel taller than it scrolls on its own instead of
 * stretching the row and being clipped.
 */
function SplitGrid({ children }: { children: ReactNode }) {
  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: "minmax(0, 3fr) minmax(0, 2fr)",
        gridTemplateRows: "minmax(0, 1fr)",
        gap: 2,
        height: "100%",
        "& > *": { minHeight: 0, overflow: "auto" },
      }}
    >
      {children}
    </Box>
  );
}

/**
 * The station's two halves for a DU task. One fetch feeds both, they share
 * one `instanceId`, and they render from the same parent so they mount in the
 * same commit. Only the form gets `sdk` + `data`: it owns the save flows and
 * the write-back.
 */
function SplitClassificationLayout({
  sdk,
  data,
  ...formProps
}: Callbacks<"du"> & {
  sdk: UiPath;
  data: CsContentValidationData;
}) {
  const { theme } = useTheme();
  const { artifacts, error } = useCsDocumentArtifacts(sdk, data);
  // Unique per mounted pair and per document, so a new pair never meets an
  // old element still answering the previous id.
  const instanceId = `cs-sample-${useId()}-${data.DocumentId}`;

  if (error) return <Alert severity="error">{error}</Alert>;
  if (!artifacts) return <CenteredText>Loading document...</CenteredText>;

  return (
    <SplitGrid>
      <ClassificationDocumentViewer
        theme={theme}
        artifacts={artifacts}
        documentId={data.DocumentId}
        instanceId={instanceId}
        style={fill}
      />
      <ClassificationForm
        theme={theme}
        {...formProps}
        sdk={sdk}
        data={data}
        artifacts={artifacts}
        instanceId={instanceId}
        style={fill}
      />
    </SplitGrid>
  );
}

/**
 * The same split for a task whose data is a Flow `ProcessedDocument`. The form
 * gets `sdk` + `processedDocument` next to the fetched artifacts, so it still
 * records the review against the span that produced the document.
 */
function IxpSplitClassificationLayout({
  sdk,
  processedDocument,
  ...formProps
}: Callbacks<"ixp"> & {
  sdk: UiPath;
  processedDocument: ProcessedDocument;
}) {
  const { theme } = useTheme();
  const { artifacts, error } = useClassificationProcessedDocumentArtifacts(
    sdk,
    processedDocument,
  );
  const documentId = processedDocument.metadata?.pipelineRunId;
  const instanceId = `cs-sample-${useId()}-${documentId}`;

  if (error) return <Alert severity="error">{error}</Alert>;
  if (!artifacts) return <CenteredText>Loading document...</CenteredText>;

  return (
    <SplitGrid>
      <ClassificationDocumentViewer
        theme={theme}
        artifacts={artifacts}
        documentId={documentId}
        instanceId={instanceId}
        style={fill}
      />
      <ClassificationForm<"ixp">
        theme={theme}
        {...formProps}
        sdk={sdk}
        processedDocument={processedDocument}
        artifacts={artifacts}
        instanceId={instanceId}
        style={fill}
      />
    </SplitGrid>
  );
}

/**
 * The page's own read of a task's artifacts, tagged with the payload it
 * belongs to, so another task shows the loading state rather than the
 * previous task's document.
 */
function useHostFetch<P extends object, A>(
  fetch: (sdk: UiPath, payload: P) => Promise<A>,
  sdk: UiPath,
  payload: P,
) {
  const [outcome, setOutcome] = useState<{
    payload: P;
    artifacts?: A;
    error?: string;
  } | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch(sdk, payload).then(
      (artifacts) => {
        if (!cancelled) setOutcome({ payload, artifacts });
      },
      (error: unknown) => {
        if (!cancelled) {
          setOutcome({
            payload,
            error: error instanceof Error ? error.message : String(error),
          });
        }
      },
    );
    return () => {
      cancelled = true;
    };
  }, [fetch, sdk, payload]);

  return outcome?.payload === payload ? outcome : null;
}

/**
 * A DU task in pre-fetched mode: the page reads the bucket files with
 * `fetchCsDocumentArtifacts`, and the widgets get `artifacts` only, so they
 * neither fetch nor save.
 */
function DuPrefetchedLayout({
  sdk,
  data,
  layout,
  ...callbacks
}: Callbacks<"du"> & {
  sdk: UiPath;
  data: CsContentValidationData;
  layout: Layout;
}) {
  const { theme } = useTheme();
  const fetched = useHostFetch<CsContentValidationData, CsDocumentArtifacts>(
    fetchCsDocumentArtifacts,
    sdk,
    data,
  );
  const instanceId = `cs-sample-${useId()}-${data.DocumentId}`;

  if (fetched?.error) {
    return (
      <Alert severity="error">
        fetchCsDocumentArtifacts failed: {fetched.error}
      </Alert>
    );
  }
  if (!fetched?.artifacts) {
    return <CenteredText>Fetching document artifacts...</CenteredText>;
  }
  const { artifacts } = fetched;

  if (layout === "station") {
    return (
      <ClassificationStation
        theme={theme}
        artifacts={artifacts}
        documentId={data.DocumentId}
        {...callbacks}
      />
    );
  }
  return (
    <SplitGrid>
      <ClassificationDocumentViewer
        theme={theme}
        artifacts={artifacts}
        documentId={data.DocumentId}
        instanceId={instanceId}
        style={fill}
      />
      <ClassificationForm
        theme={theme}
        {...callbacks}
        artifacts={artifacts}
        documentId={data.DocumentId}
        instanceId={instanceId}
        style={fill}
      />
    </SplitGrid>
  );
}

/**
 * An IXP task in pre-fetched mode: the page reads the document through the
 * run's trace with `fetchClassificationProcessedDocumentArtifacts`, and the
 * widgets get `artifacts` only.
 */
function IxpPrefetchedLayout({
  sdk,
  processedDocument,
  layout,
  ...callbacks
}: Callbacks<"ixp"> & {
  sdk: UiPath;
  processedDocument: ProcessedDocument;
  layout: Layout;
}) {
  const { theme } = useTheme();
  const fetched = useHostFetch<ProcessedDocument, CsIxpDocumentArtifacts>(
    fetchClassificationProcessedDocumentArtifacts,
    sdk,
    processedDocument,
  );
  const documentId = processedDocument.metadata?.pipelineRunId;
  const instanceId = `cs-sample-${useId()}-${documentId}`;

  if (fetched?.error) {
    return (
      <Alert severity="error">
        fetchClassificationProcessedDocumentArtifacts failed: {fetched.error}
      </Alert>
    );
  }
  if (!fetched?.artifacts) {
    return <CenteredText>Fetching document artifacts...</CenteredText>;
  }
  const { artifacts } = fetched;

  if (layout === "station") {
    return (
      <ClassificationStation<"ixp">
        theme={theme}
        artifacts={artifacts}
        documentId={documentId}
        {...callbacks}
      />
    );
  }
  return (
    <SplitGrid>
      <ClassificationDocumentViewer
        theme={theme}
        artifacts={artifacts}
        documentId={documentId}
        instanceId={instanceId}
        style={fill}
      />
      <ClassificationForm<"ixp">
        theme={theme}
        {...callbacks}
        artifacts={artifacts}
        documentId={documentId}
        instanceId={instanceId}
        style={fill}
      />
    </SplitGrid>
  );
}

/**
 * Classification Station in **self-fetching** mode, for either kind of
 * Document Classification task:
 *
 * - **`CsContentValidationData`**: the widget receives `sdk` + `data` and
 *   reads the file straight from the task's storage-bucket paths, then writes
 *   submits and drafts back to `ValidatedClassificationResultsPath` itself.
 *   Completing the task and reporting an exception stay with the page.
 * - **A Flow `ProcessedDocument`**: the widget receives `sdk` +
 *   `processedDocument`, reads the document through the run's trace, and
 *   records submits, drafts and exceptions against the producing span. The
 *   page completes the task on submit, with the validated document as its
 *   data; an exception needs nothing more from it.
 *
 * The layout toggle swaps the full station for its two halves,
 * `ClassificationDocumentViewer` and `ClassificationForm`, linked by one
 * `instanceId`. The fetch toggle switches to **pre-fetched** mode: the page
 * reads the artifacts and records the review itself with the package's
 * exported helpers, and the widgets get `artifacts` only. The task completes
 * the same way in both modes.
 */
function ClassificationStationPage({
  uipathSdk,
}: ClassificationStationPageProps) {
  const { theme } = useTheme();
  const {
    taskList,
    tasksLoading,
    fetchTasks,
    selectedTaskId,
    selectedTask,
    contentValidationData,
    processedDocument,
    taskLoading,
    selectTask,
    clearSelection,
  } = useDocumentValidationTasks<CsContentValidationData>(
    uipathSdk,
    TaskType.DocumentClassification,
  );

  useEffect(() => {
    loadClassificationStationWcOnDemand();
  }, []);

  // The split as the reviewer edits it, from `onSplitClassifications`.
  const [split, setSplit] = useState<SplitClassifications | null>(null);
  const [dirty, setDirty] = useState(false);
  const [layout, setLayout] = useState<Layout>("station");
  const [fetchMode, setFetchMode] = useState<FetchMode>("widget");

  const selectAnotherTask = useCallback(
    (taskId: number) => {
      setSplit(null);
      setDirty(false);
      selectTask(taskId);
    },
    [selectTask],
  );

  // `result` is set because the widget has `sdk` + `data` and persisted it.
  const handleSubmit = useCallback(
    async (
      _request: CsSaveClassificationRequest,
      result?: SaveClassificationResult,
    ) => {
      if (!result?.success) {
        console.error("Submit failed:", result?.error);
        return;
      }
      if (!selectedTask) return;
      try {
        await selectedTask.complete({
          type: TaskType.DocumentClassification,
          action: "Completed",
        });
        clearSelection();
        await fetchTasks();
      } catch (err) {
        console.error("Failed to complete task:", err);
      }
    },
    [selectedTask, fetchTasks, clearSelection],
  );

  // A `ProcessedDocument` task completes with the validated document, which
  // the widget returns whether or not its write to the span succeeded.
  const handleIxpSubmit = useCallback(
    async (
      _request: CsSaveClassificationRequest<"ixp">,
      result?: SaveClassificationResult,
    ) => {
      if (!result?.success) {
        console.warn("Recording the review failed:", result?.error);
      }
      if (!selectedTask || !result?.processedDocument) {
        console.error("Submit returned no validated document.");
        return;
      }
      try {
        await selectedTask.complete({
          type: TaskType.DocumentClassification,
          action: "Completed",
          data: result.processedDocument,
        });
        clearSelection();
        await fetchTasks();
      } catch (err) {
        console.error("Failed to complete task:", err);
      }
    },
    [selectedTask, fetchTasks, clearSelection],
  );

  const handleReportException = useCallback(
    async (taskId: number, request: ICsSaveExceptionReportRequest) => {
      try {
        const response = await new OrchestratorDuModule(
          uipathSdk,
        ).submitExceptionReport(
          taskId,
          request.documentId,
          request.exceptionReport.Reason ||
            "Reported via Classification Station",
          { folderId: selectedTask?.folderId },
        );
        if (!response.IsSuccessful) {
          console.error("submitExceptionReport failed:", response.ErrorMessage);
        }
        clearSelection();
        await fetchTasks();
      } catch (error) {
        console.error("submitExceptionReport threw:", error);
      }
    },
    [uipathSdk, selectedTask, fetchTasks, clearSelection],
  );

  const toolbar = (
    <Stack direction="row" spacing={2} sx={{ mb: 2 }} alignItems="center">
      {/* What the open task's `data` is, so it is clear which path loads. */}
      <Chip
        size="small"
        variant="outlined"
        color={processedDocument ? "secondary" : "primary"}
        label={
          processedDocument ? "ProcessedDocument" : "ContentValidationData"
        }
      />
      <ToggleButtonGroup
        size="small"
        exclusive
        value={layout}
        onChange={(_event, value: Layout | null) => {
          if (!value) return;
          setSplit(null);
          setDirty(false);
          setLayout(value);
        }}
      >
        <ToggleButton value="station">Full station</ToggleButton>
        <ToggleButton value="split">Form + viewer</ToggleButton>
      </ToggleButtonGroup>
      <ToggleButtonGroup
        size="small"
        exclusive
        value={fetchMode}
        onChange={(_event, value: FetchMode | null) => {
          if (!value) return;
          setSplit(null);
          setDirty(false);
          setFetchMode(value);
        }}
      >
        <ToggleButton value="widget">Widget fetches</ToggleButton>
        <ToggleButton value="prefetched">Pre-fetched</ToggleButton>
      </ToggleButtonGroup>
      <Alert severity={dirty ? "warning" : "info"} sx={{ flex: 1 }}>
        {split && split.split.length > 0
          ? split.split
              .map((s) => `${s.documentTypeId}: pages ${s.pageRange}`)
              .join(" · ")
          : "The current split appears here as the reviewer edits it."}
        {dirty ? " (unsaved)" : ""}
      </Alert>
    </Stack>
  );

  const renderDocument = () => {
    if (taskLoading) return <CenteredText>Loading task...</CenteredText>;
    if (!selectedTask || (!contentValidationData && !processedDocument)) {
      return <CenteredText>Select a task from the list</CenteredText>;
    }

    const frame = (widget: ReactNode) => (
      <Box
        sx={{
          height: "100%",
          p: 2,
          display: "flex",
          flexDirection: "column",
          minHeight: 0,
        }}
      >
        {toolbar}
        <Box sx={{ flex: 1, minHeight: 0, overflow: "hidden" }}>{widget}</Box>
      </Box>
    );

    if (processedDocument) {
      const document = processedDocument as ProcessedDocument;
      if (fetchMode === "prefetched") {
        // The widget has no payload, so it reports no `result`: the page
        // records the review, then hands the outcome to the same handlers.
        const hostCallbacks: Callbacks<"ixp"> = {
          onSplitClassifications: setSplit,
          onDirtyChange: setDirty,
          onSubmit: async (request) =>
            handleIxpSubmit(
              request,
              await submitClassificationProcessedDocument(
                uipathSdk,
                document,
                request,
              ),
            ),
          onSaveAsDraft: async (request) => {
            const result = await saveClassificationProcessedDocumentAsDraft(
              uipathSdk,
              document,
              request,
            );
            if (result.success) setDirty(false);
            else console.error("Draft save failed:", result.error);
          },
          onReportException: async (request) => {
            const result = await reportClassificationProcessedDocumentException(
              uipathSdk,
              document,
              request,
            );
            if (!result.success) {
              console.error("Recording the exception failed:", result.error);
            }
          },
        };
        return frame(
          <IxpPrefetchedLayout
            key={selectedTask.id}
            sdk={uipathSdk}
            processedDocument={document}
            layout={layout}
            {...hostCallbacks}
          />,
        );
      }
      const ixpCallbacks: Callbacks<"ixp"> = {
        onSplitClassifications: setSplit,
        onDirtyChange: setDirty,
        onSubmit: handleIxpSubmit,
        onSaveAsDraft: (_request, result) =>
          result?.success
            ? setDirty(false)
            : console.error("Draft save failed:", result?.error),
        onReportException: (_request, result) => {
          if (!result?.success) {
            console.error("Recording the exception failed:", result?.error);
          }
        },
      };
      return frame(
        layout === "split" ? (
          <IxpSplitClassificationLayout
            key={selectedTask.id}
            sdk={uipathSdk}
            processedDocument={document}
            {...ixpCallbacks}
          />
        ) : (
          <ClassificationStation<"ixp">
            theme={theme}
            key={selectedTask.id}
            sdk={uipathSdk}
            processedDocument={document}
            {...ixpCallbacks}
          />
        ),
      );
    }
    if (!contentValidationData) return null;

    if (fetchMode === "prefetched") {
      const data = contentValidationData;
      const hostCallbacks: Callbacks<"du"> = {
        onSplitClassifications: setSplit,
        onDirtyChange: setDirty,
        onSubmit: async (request) =>
          handleSubmit(
            request,
            await submitClassification(uipathSdk, data, request),
          ),
        onSaveAsDraft: async (request) => {
          const result = await saveClassificationAsDraft(
            uipathSdk,
            data,
            request,
          );
          if (result.success) setDirty(false);
          else console.error("Draft save failed:", result.error);
        },
        onReportException: (request) =>
          handleReportException(selectedTask.id, request),
      };
      return frame(
        <DuPrefetchedLayout
          key={selectedTask.id}
          sdk={uipathSdk}
          data={data}
          layout={layout}
          {...hostCallbacks}
        />,
      );
    }

    // The same handlers drive either layout.
    const callbacks: Callbacks<"du"> = {
      onSplitClassifications: setSplit,
      onDirtyChange: setDirty,
      onSubmit: handleSubmit,
      onSaveAsDraft: (_request, result) =>
        result?.success
          ? setDirty(false)
          : console.error("Draft save failed:", result?.error),
      onReportException: (request) =>
        handleReportException(selectedTask.id, request),
    };

    return frame(
      layout === "split" ? (
        <SplitClassificationLayout
          key={selectedTask.id}
          sdk={uipathSdk}
          data={contentValidationData}
          {...callbacks}
        />
      ) : (
        <ClassificationStation
          theme={theme}
          sdk={uipathSdk}
          data={contentValidationData}
          {...callbacks}
        />
      ),
    );
  };

  return (
    <>
      <PageHeader widgetId="classification-station" />
      <Box sx={{ flex: 1, overflow: "auto", height: "calc(100vh - 160px)" }}>
        <Grid container sx={{ height: "100%" }}>
          <Grid
            size={3}
            sx={{
              borderRight: 1,
              borderColor: "divider",
              height: "100%",
              overflow: "auto",
            }}
          >
            <TaskQueueRail
              uipathSdk={uipathSdk}
              tasks={taskList}
              tasksLoading={tasksLoading}
              selectedTaskId={selectedTaskId}
              onSelectTask={selectAnotherTask}
              onReload={fetchTasks}
              onStatusChange={clearSelection}
            />
          </Grid>
          <Grid size={9} sx={{ height: "100%" }}>
            {renderDocument()}
          </Grid>
        </Grid>
      </Box>
    </>
  );
}

export default ClassificationStationPage;
