import type { Meta, StoryObj } from "@storybook/react-vite";
import { UiPath } from "@uipath/uipath-typescript/core";
import { useEffect, useId, useState } from "react";
import { ClassificationDocumentViewer } from "./ClassificationDocumentViewer";
import { ClassificationForm } from "./ClassificationForm";
import { ClassificationStation } from "./ClassificationStation";
import { configureClassificationStationWc } from "./loadClassificationStationWc";
import type { ProcessedDocument } from "./processedDocument/types";
import {
  ClassificationStationLanguage,
  type ClassificationStationProps,
  type CsContentValidationData,
} from "./types";
import { useCsDocumentArtifacts } from "./useCsDocumentArtifacts";

// Served from `public/du-cs-wc` — staged by the `prestorybook` script and
// exposed via `staticDirs` in `.storybook/main.ts`. `includeFonts` because
// Storybook does not load Material Icons globally.
configureClassificationStationWc({
  deploymentUrl: "/du-cs-wc",
  includeFonts: true,
}).catch((error: unknown) => {
  console.error(
    "Failed to load the Classification Station web component:",
    error,
  );
});

interface ClassificationStationStoryArgs extends Omit<
  ClassificationStationProps,
  "sdk"
> {
  baseUrl: string;
  orgName: string;
  tenantName: string;
  secret: string;
  /** Render the station's two halves, linked, in a layout of the story's own. */
  split: boolean;
  /** A Flow classification node's output; when set, the station loads it instead of `data`. */
  ixpDocument?: ProcessedDocument;
}

/**
 * The form and the viewer side by side, the form on the right. They share one
 * fetch and one `instanceId`, and render from the same parent, so they mount
 * together.
 */
const SplitStation = ({
  sdk,
  data,
  ...props
}: Omit<ClassificationStationProps, "sdk" | "data"> & {
  sdk: UiPath;
  data: CsContentValidationData;
}) => {
  const { artifacts, error } = useCsDocumentArtifacts(sdk, data);
  // Unique per mounted pair and per document.
  const instanceId = `story-${useId()}-${data.DocumentId}`;
  if (error) return <div style={{ padding: 24 }}>{error}</div>;
  if (!artifacts) return <div style={{ padding: 24 }}>Loading document…</div>;
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "2fr 1fr",
        gap: 8,
        height: "100%",
      }}
    >
      <ClassificationDocumentViewer
        artifacts={artifacts}
        documentId={data.DocumentId}
        instanceId={instanceId}
        theme={props.theme}
        language={props.language}
        style={{ display: "block", height: "100%" }}
      />
      <ClassificationForm
        {...props}
        sdk={sdk}
        data={data}
        artifacts={artifacts}
        instanceId={instanceId}
        style={{ display: "block", height: "100%" }}
      />
    </div>
  );
};

const ClassificationStationWithSdk = ({
  baseUrl,
  orgName,
  tenantName,
  secret,
  split,
  ixpDocument,
  ...props
}: ClassificationStationStoryArgs) => {
  const [state, setState] = useState<{
    sdk: UiPath | null;
    error: string | null;
  }>({ sdk: null, error: null });

  useEffect(() => {
    if (!baseUrl || !orgName || !tenantName || !secret) return;

    let cancelled = false;
    const initSdk = async () => {
      try {
        const uipath = new UiPath({
          baseUrl: /^https?:\/\//.test(baseUrl)
            ? baseUrl
            : `https://${baseUrl}`,
          orgName,
          tenantName,
          secret,
        });
        await uipath.initialize();
        if (!cancelled) setState({ sdk: uipath, error: null });
      } catch (err) {
        if (!cancelled) {
          setState({
            sdk: null,
            error:
              err instanceof Error ? err.message : "Failed to initialize SDK",
          });
        }
      }
    };

    initSdk();
    return () => {
      cancelled = true;
    };
  }, [baseUrl, orgName, tenantName, secret]);

  const { sdk, error } = state;

  if (!baseUrl || !orgName || !tenantName || !secret) {
    return (
      <div style={{ padding: 24, color: "#666" }}>
        Please provide baseUrl, orgName, tenantName, and secret in the controls
        panel below.
      </div>
    );
  }
  if (error) {
    return (
      <div style={{ padding: 24, color: "#d32f2f" }}>
        SDK initialization failed: {error}
      </div>
    );
  }
  if (!sdk) return <div style={{ padding: 24 }}>Initializing SDK...</div>;

  if (ixpDocument) {
    return (
      <ClassificationStation<"ixp">
        sdk={sdk}
        processedDocument={ixpDocument}
        theme={props.theme}
        language={props.language}
        isReadonly={props.isReadonly}
        enableSaveAsDraft={props.enableSaveAsDraft}
        options={props.options}
        onSubmit={(request, result) =>
          console.info("[ClassificationStation] submit", request, result)
        }
        onSaveAsDraft={(request, result) =>
          console.info("[ClassificationStation] draft", request, result)
        }
        onReportException={(request, result) =>
          console.info("[ClassificationStation] exception", request, result)
        }
      />
    );
  }
  if (split && props.data) {
    return <SplitStation {...props} sdk={sdk} data={props.data} />;
  }
  return <ClassificationStation sdk={sdk} {...props} />;
};

const mockData: CsContentValidationData = {
  BucketName: "",
  BucketId: 0,
  // The folder the bucket lives in — fill in one of the two.
  FolderId: undefined,
  FolderKey: "",
  DocumentId: "",
  DocumentPath: "",
  EncodedDocumentPath: "",
  TextPath: "",
  DocumentObjectModelPath: "",
  TaxonomyPath: "",
  AutomaticClassificationResultsPath: "",
  ValidatedClassificationResultsPath: "",
  CustomizationInfoPath: "",
  ExtractorPayloadsPath: "",
  ShowOnlyRelevantPageRange: "false",
  AdditionalDataPath: "",
  OriginalDocumentFileName: "",
};

const meta: Meta<typeof ClassificationStationWithSdk> = {
  title: "Components/ClassificationStation",
  component: ClassificationStationWithSdk,
  decorators: [
    (Story) => (
      <div style={{ height: "800px" }}>
        <Story />
      </div>
    ),
  ],
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component: `
A React wrapper for the UiPath Document Understanding Classification Station standalone web component:
page thumbnails, the document viewer and the split/classify form.

Given \`sdk\` + \`data\` (a classification task's \`CsContentValidationData\`), it reads the
artifacts from the task's storage bucket and writes submits and drafts back to
\`ValidatedClassificationResultsPath\`. Given \`artifacts\`, it makes no HTTP calls.

\`\`\`tsx
import {
  configureClassificationStationWc,
  ClassificationStation,
} from '@uipath/ui-widgets-classification-station';

configureClassificationStationWc({ deploymentUrl: '/du-cs-wc', includeFonts: true });

<ClassificationStation
  sdk={sdk}
  data={task.data}
  onSubmit={(request, result) => result?.success && completeTask(request.classification)}
/>
\`\`\``,
      },
    },
  },
  tags: ["autodocs"],
  argTypes: {
    baseUrl: {
      description: "UiPath API base URL",
      control: "text",
      table: { category: "SDK Configuration" },
    },
    orgName: {
      description: "UiPath organization name",
      control: "text",
      table: { category: "SDK Configuration" },
    },
    tenantName: {
      description: "UiPath tenant name",
      control: "text",
      table: { category: "SDK Configuration" },
    },
    secret: {
      description: "UiPath API secret for authentication",
      control: "text",
      table: { category: "SDK Configuration" },
    },
    data: {
      description:
        "CsContentValidationData: the bucket paths, document ID, and the folder they live in (FolderId or FolderKey).",
      control: "object",
    },
    theme: {
      control: "select",
      options: [
        "light",
        "dark",
        "light-hc",
        "dark-hc",
        "future-light",
        "future-dark",
      ],
    },
    language: {
      control: "select",
      options: Object.keys(ClassificationStationLanguage),
      mapping: ClassificationStationLanguage,
    },
    isReadonly: { control: "boolean" },
    enableSaveAsDraft: { control: "boolean" },
    options: {
      description:
        "IClassificationStationOptions: display and behaviour settings, e.g. { hideReportAsExceptionButton: true, documentViewerOptions: { floatingButtonsOptions: { hideZoom: true } } }.",
      control: "object",
    },
    ixpDocument: {
      description:
        "ProcessedDocument: a Flow classification node's output (type Classification). When set, the station reads it through the run's trace instead of `data`.",
      control: "object",
    },
    split: {
      description:
        "Render ClassificationForm and ClassificationDocumentViewer, linked by instanceId, instead of the full station.",
      control: "boolean",
    },
  },
  args: {
    baseUrl: "alpha.uipath.com",
    orgName: "",
    tenantName: "",
    secret: "",
    data: mockData,
    theme: "light",
    language: ClassificationStationLanguage.English,
    isReadonly: false,
    enableSaveAsDraft: true,
    split: false,
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "Fill in the SDK configuration and a classification task's data in the controls panel to load a file.",
      },
    },
  },
};

export const SplitLayout: Story = {
  args: { split: true },
  parameters: {
    docs: {
      description: {
        story:
          "The station's two halves, `ClassificationDocumentViewer` and `ClassificationForm`, linked by one `instanceId` and fed one fetch. The form owns the save flows.",
      },
    },
  },
};

export const IxpProcessedDocument: Story = {
  args: {
    ixpDocument: {
      version: "",
      type: "Classification",
      taxonomy: {},
      result: {},
      metadata: { pipelineRunId: "", traceId: "", spanId: "", folderKey: "" },
    } as ProcessedDocument,
  },
  parameters: {
    docs: {
      description: {
        story:
          "An IXP classification: paste a Flow classification task's `ProcessedDocument` into `ixpDocument`. The station reads the document through the run's trace, opens on the review saved against the span if there is one, and records submits, drafts and exceptions there. Outcomes are logged to the console. The token needs `Traces.Api`, `OR.Buckets.Read` and `OR.Users.Read`.",
      },
    },
  },
};
