import {
  Alert,
  Box,
  Grid,
  Stack,
  ToggleButton,
  ToggleButtonGroup,
} from "@mui/material";
import {
  ClassificationDocumentViewer,
  ClassificationForm,
  ClassificationStation,
  useCsDocumentArtifacts,
  type CsClassificationProps,
  type CsContentValidationData,
  type CsSaveClassificationRequest,
  type ICsSaveExceptionReportRequest,
  type SaveClassificationResult,
  type SplitClassifications,
} from "@uipath/ui-widgets-classification-station";
import type { UiPath } from "@uipath/uipath-typescript/core";
import { OrchestratorDuModule } from "@uipath/uipath-typescript/orchestrator-du-module";
import { TaskType } from "@uipath/uipath-typescript/tasks";
import { useCallback, useEffect, useId, useState } from "react";
import { loadClassificationStationWcOnDemand } from "../duWcLoader";
import PageHeader from "./PageHeader";
import CenteredText from "./ValidationStation/CenteredText";
import TaskQueueRail from "./ValidationStation/TaskQueueRail";
import { useDocumentValidationTasks } from "./ValidationStation/useDocumentValidationTasks";

interface ClassificationStationPageProps {
  uipathSdk: UiPath;
}

type Layout = "station" | "split";

const fill = { display: "block", height: "100%", minWidth: 0 } as const;

/**
 * The station's two halves, the viewer on the left and the form on the right.
 * One fetch feeds both, they share one `instanceId`, and they render from the
 * same parent so they mount in the same commit. Only the form gets `sdk` +
 * `data`: it owns the save flows and the write-back.
 */
function SplitClassificationLayout({
  sdk,
  data,
  ...formProps
}: Omit<CsClassificationProps, "sdk" | "data"> & {
  sdk: UiPath;
  data: CsContentValidationData;
}) {
  const { artifacts, error } = useCsDocumentArtifacts(sdk, data);
  // Unique per mounted pair and per document, so a new pair never meets an
  // old element still answering the previous id.
  const instanceId = `cs-sample-${useId()}-${data.DocumentId}`;

  if (error) return <Alert severity="error">{error}</Alert>;
  if (!artifacts) return <CenteredText>Loading document...</CenteredText>;

  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: "minmax(0, 3fr) minmax(0, 2fr)",
        gap: 2,
        height: "100%",
      }}
    >
      <ClassificationDocumentViewer
        artifacts={artifacts}
        documentId={data.DocumentId}
        instanceId={instanceId}
        style={fill}
      />
      <ClassificationForm
        {...formProps}
        sdk={sdk}
        data={data}
        artifacts={artifacts}
        instanceId={instanceId}
        style={fill}
      />
    </Box>
  );
}

/**
 * Classification Station in **self-fetching** mode: the widget receives `sdk`
 * + `data` and reads the file straight from the storage-bucket paths on the
 * task's `CsContentValidationData`, then writes submits and drafts back to
 * `ValidatedClassificationResultsPath` itself. Completing the task and
 * reporting an exception stay with the page.
 *
 * The toggle swaps the full station for its two halves,
 * `ClassificationDocumentViewer` and `ClassificationForm`, linked by one
 * `instanceId`.
 */
function ClassificationStationPage({
  uipathSdk,
}: ClassificationStationPageProps) {
  const {
    taskList,
    tasksLoading,
    fetchTasks,
    selectedTaskId,
    selectedTask,
    contentValidationData,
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

  const renderDocument = () => {
    if (taskLoading) return <CenteredText>Loading task...</CenteredText>;
    if (!selectedTask || !contentValidationData) {
      return <CenteredText>Select a task from the list</CenteredText>;
    }

    // The same handlers drive either layout.
    const callbacks: Omit<CsClassificationProps, "sdk" | "data"> = {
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

    return (
      <Box
        sx={{
          height: "100%",
          p: 2,
          display: "flex",
          flexDirection: "column",
          minHeight: 0,
        }}
      >
        <Stack direction="row" spacing={2} sx={{ mb: 2 }} alignItems="center">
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
          <Alert severity={dirty ? "warning" : "info"} sx={{ flex: 1 }}>
            {split && split.split.length > 0
              ? split.split
                  .map((s) => `${s.documentTypeId}: pages ${s.pageRange}`)
                  .join(" · ")
              : "The current split appears here as the reviewer edits it."}
            {dirty ? " (unsaved)" : ""}
          </Alert>
        </Stack>
        <Box sx={{ flex: 1, minHeight: 0, overflow: "hidden" }}>
          {layout === "split" ? (
            <SplitClassificationLayout
              key={selectedTask.id}
              sdk={uipathSdk}
              data={contentValidationData}
              {...callbacks}
            />
          ) : (
            <ClassificationStation
              sdk={uipathSdk}
              data={contentValidationData}
              {...callbacks}
            />
          )}
        </Box>
      </Box>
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
