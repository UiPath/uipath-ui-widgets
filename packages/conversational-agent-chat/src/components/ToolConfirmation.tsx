import { useRef, useState } from "react";
import { Button, cn } from "@uipath/apollo-wind";
import type { ToolCallConfirmationValue } from "@uipath/uipath-typescript/conversational-agent";
import {
  AgentSchemaForm,
  type AgentSchemaFormHandle,
} from "./AgentSchemaForm/AgentSchemaForm";
import type { InputSchema } from "./AgentSchemaForm/types";
import { normalizeValue } from "../utils/normalizeValue";
import { RenderErrorBoundary } from "./RenderErrorBoundary";

/** Strings for tool confirmation UI; pass from the chat root so parallel React roots stay in sync with locale. */
export interface ToolConfirmationLabels {
  cancel: string;
  confirm: string;
  statusCancelled: string;
  statusConfirmed: string;
}

export interface ToolConfirmationProps {
  confirmationData: ToolCallConfirmationValue;
  isCompleted: boolean;
  wasRejected?: boolean;
  labels: ToolConfirmationLabels;
  onApprove: (endValue: { input?: unknown }) => void;
  onCancel: () => void;
}

export function ToolConfirmation({
  confirmationData,
  isCompleted,
  wasRejected,
  labels,
  onApprove,
  onCancel,
}: ToolConfirmationProps) {
  const formRef = useRef<AgentSchemaFormHandle>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formFailed, setFormFailed] = useState(false);

  const approve = (input: unknown) => {
    setIsSubmitting(true);
    onApprove({ input });
  };

  if (isCompleted) {
    return (
      <div className="my-3 flex flex-col gap-2 rounded-lg border border-border bg-background p-4">
        <span className="text-sm font-semibold">
          {confirmationData.toolName}
        </span>
        <span
          className={cn(
            "text-[13px] italic",
            wasRejected ? "text-destructive" : "text-success-text",
          )}
        >
          {wasRejected ? labels.statusCancelled : labels.statusConfirmed}
        </span>
      </div>
    );
  }

  return (
    <div className="my-3 flex flex-col gap-3 rounded-lg border border-border bg-background p-4">
      <span className="border-b border-border pb-3 text-sm font-semibold">
        {confirmationData.toolName}
      </span>
      <RenderErrorBoundary
        onError={() => setFormFailed(true)}
        fallback={
          <pre className="max-h-64 overflow-auto whitespace-pre-wrap break-words rounded-md border border-border p-3 text-xs">
            {JSON.stringify(confirmationData.inputValue ?? {}, null, 2)}
          </pre>
        }
      >
        <AgentSchemaForm
          inputSchema={confirmationData.inputSchema as InputSchema}
          initialValues={
            normalizeValue(confirmationData.inputValue ?? {}) as Record<
              string,
              unknown
            >
          }
          disabled={isSubmitting}
          formRef={formRef}
          collapsibleOptional
          onSubmit={async (data) => {
            approve(data);
          }}
        />
      </RenderErrorBoundary>
      <div className="mt-1 flex justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          disabled={isSubmitting}
          onClick={() => {
            setIsSubmitting(true);
            onCancel();
          }}
        >
          {labels.cancel}
        </Button>
        <Button
          type="button"
          disabled={isSubmitting}
          onClick={() => {
            // Without the form there is nothing to edit or validate, so the
            // input goes back exactly as the agent sent it.
            if (formFailed) approve(confirmationData.inputValue ?? {});
            else formRef.current?.submit();
          }}
        >
          {labels.confirm}
        </Button>
      </div>
    </div>
  );
}
