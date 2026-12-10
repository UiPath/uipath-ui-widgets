import type { Meta, StoryObj } from "@storybook/react-vite";
import { UiPath } from "@uipath/uipath-typescript/core";
import { useEffect, useState } from "react";
import { ConversationalAgentPickerChat } from "./ConversationalAgentPickerChat";
import "./ConversationalAgentChat.scss";
import type { ConversationalAgentPickerChatProps } from "./types";

interface ConversationalAgentPickerChatStoryArgs extends Omit<
  ConversationalAgentPickerChatProps,
  "sdk"
> {
  baseUrl: string;
  orgName: string;
  tenantName: string;
  secret: string;
}

const ConversationalAgentPickerChatWithSdk = ({
  baseUrl,
  orgName,
  tenantName,
  secret,
  ...pickerProps
}: ConversationalAgentPickerChatStoryArgs) => {
  const [state, setState] = useState<{
    sdk: UiPath | null;
    error: string | null;
  }>({ sdk: null, error: null });

  useEffect(() => {
    if (!baseUrl || !orgName || !tenantName || !secret) {
      return;
    }

    let cancelled = false;
    const initSdk = async () => {
      try {
        const normalizedBaseUrl = baseUrl.match(/^https?:\/\//)
          ? baseUrl
          : `https://${baseUrl}`;
        const uipath = new UiPath({
          baseUrl: normalizedBaseUrl,
          orgName,
          tenantName,
          secret,
        });
        await uipath.initialize();
        if (!cancelled) {
          setState({ sdk: uipath, error: null });
        }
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

  if (!sdk) {
    return <div style={{ padding: 24 }}>Initializing SDK...</div>;
  }

  return <ConversationalAgentPickerChat sdk={sdk} {...pickerProps} />;
};

const meta = {
  title: "Components/ConversationalAgentPickerChat",
  component: ConversationalAgentPickerChatWithSdk,
  decorators: [
    (Story) => (
      <div style={{ height: "600px" }}>
        <Story />
      </div>
    ),
  ],
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component: `
Lists the conversational agents an SDK can reach and opens \`ConversationalAgentChat\` for the one the user picks.

For installation and usage, see the [Conversational Agent Chat docs](https://uipath.github.io/uipath-typescript/react-widgets/conversational-agent-chat/#agent-picker-chat).`,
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
    locale: {
      description: "Locale for the chat UI",
      control: "select",
      options: [
        "en",
        "es",
        "pt",
        "de",
        "fr",
        "ja",
        "ko",
        "ru",
        "tr",
        "zh-CN",
        "zh-TW",
        "pt-BR",
        "es-MX",
      ],
    },
    theme: {
      description: "Visual theme for the chat UI",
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
    readOnly: {
      description: "When true, disables user input in the chat view",
      control: "boolean",
    },
    overrideLabels: {
      description:
        "Override default labels for title, footer disclaimer, and input placeholder in the chat view",
      control: "object",
    },
  },
  args: {
    baseUrl: "cloud.uipath.com",
    orgName: "",
    tenantName: "",
    secret: "",
    locale: "en",
    theme: "light",
    readOnly: false,
    overrideLabels: undefined,
  },
} satisfies Meta<typeof ConversationalAgentPickerChatWithSdk>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "Default picker. Fill in the SDK configuration in the controls panel to load the agent list.",
      },
    },
  },
};

export const DarkTheme: Story = {
  args: {
    theme: "dark",
  },
  parameters: {
    docs: {
      description: {
        story: "Picker with the dark theme applied to the chat view.",
      },
    },
  },
};
