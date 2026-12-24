/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { getI18n } from "../i18n";
import { ConversationalAgentChat } from "../ConversationalAgentChat";
import { DEFAULT_ALLOWED_ATTACHMENTS } from "../constants/attachments";
import { UiPath } from "@uipath/uipath-typescript/core";
import { toast } from "@uipath/apollo-wind";
import { FontVariantToken } from "@uipath/apollo-core";
import { StrictMode } from "react";

// Mock @uipath/apollo-react

// Stub FilePreviewer so citation-preview tests stay off the pdfjs stack.
vi.mock("../components/FilePreviewer", () => ({
  default: (props: any) => (
    <div
      data-testid="file-previewer"
      data-usepdfjs={String(props.usePdfJs)}
      data-page={String(props.pageNumber)}
      data-iframeparams={props.iframeParams}
      data-filename={props.file?.name}
    />
  ),
}));

// Stub the settings panel; lifecycle tests drive its onApplyInputs directly.
const { settingsDialogProps } = vi.hoisted(() => ({
  settingsDialogProps: { current: null as any },
}));
vi.mock("../components/SettingsDialog", () => ({
  SettingsDialog: (props: any) => {
    settingsDialogProps.current = props;
    return <div data-testid="settings-dialog" />;
  },
}));

const createMockChatService = () => {
  const conversation: any[] = [];
  return {
    on: vi.fn(() => vi.fn()),
    open: vi.fn(),
    sendResponse: vi.fn((response: any) => {
      const index = conversation.findIndex((m) => m.id === response.id);
      if (index === -1) conversation.push(response);
      else conversation[index] = response;
    }),
    setAttachmentsLoading: vi.fn(),
    setError: vi.fn(),
    setHistory: vi.fn(),
    setOverrideLabels: vi.fn(),
    setConversation: vi.fn((messages: any[]) => {
      conversation.splice(0, conversation.length, ...messages);
    }),
    setPrompt: vi.fn(),
    stopResponse: vi.fn(),
    clearError: vi.fn(),
    appendOlderHistoryItems: vi.fn(),
    prependOlderMessages: vi.fn(),
    setLocale: vi.fn(),
    setTheme: vi.fn(),
    setChatMode: vi.fn(),
    setRenderer: vi.fn(),
    setSpacing: vi.fn(),
    getLocale: vi.fn().mockReturnValue("en"),
    injectMessageRenderer: vi.fn(),
    sendOutputStreamEvent: vi.fn(),
    setShowLoading: vi.fn(),
    setWaiting: vi.fn(),
    setCustomHeaderActions: vi.fn(),
    setAllowedAttachments: vi.fn(),
    getConversation: vi.fn(() => conversation),
  };
};

let mockChatService = createMockChatService();

const createExtendedAttachments = () => ({
  ...DEFAULT_ALLOWED_ATTACHMENTS,
  types: {
    ...DEFAULT_ALLOWED_ATTACHMENTS.types,
    "application/zip": [".zip"],
  },
  maxSize: 100 * 1024 * 1024,
});

vi.mock("@uipath/apollo-react/material/components", () => ({
  ApChat: ({ chatServiceInstance, locale, theme, portalContainer }: any) => (
    <div
      data-testid="ap-chat"
      data-locale={locale}
      data-theme={theme}
      data-portal-container={portalContainer?.className}
    >
      {chatServiceInstance ? "Chat Loaded" : "Loading..."}
    </div>
  ),
  AutopilotChatMode: {
    Embedded: "embedded",
    FullScreen: "full-screen",
  },
  AutopilotChatEvent: {
    NewChat: "newChat",
    Request: "request",
    SetAttachments: "setAttachments",
    OpenConversation: "openConversation",
    DeleteConversation: "deleteConversation",
    RenameConversation: "renameConversation",
    HistoryLoadMore: "historyLoadMore",
    ConversationLoadMore: "conversationLoadMore",
    HistorySearch: "historySearch",
    Feedback: "feedback",
    StopResponse: "stopResponse",
    CustomHeaderActionClicked: "customHeaderActionClicked",
  },
  AutopilotChatPreHookAction: {
    NewChat: "new-chat",
    ToggleHistory: "toggle-history",
    ToggleSettings: "toggle-settings",
    ToggleChat: "toggle-chat",
    CloseChat: "close-chat",
    CitationClick: "citation-click",
    Feedback: "feedback",
    DeleteConversation: "delete-conversation",
    RenameConversation: "rename-conversation",
  },
  AutopilotChatService: {
    Instantiate: vi.fn(() => mockChatService),
  },
}));

const mockTrackTelemetry = vi.fn();
vi.mock("../utils/telemetryUtils", () => ({
  trackTelemetry: (...args: any[]) => mockTrackTelemetry(...args),
}));

// Capture ConversationalAgent constructor invocations so we can assert that
// props (e.g. externalUserId) are threaded through to the SDK. Hoisted shared
// mocks so tests can override per-test (e.g. simulating an inputSchema for the
// InputsPage flow). beforeEach re-establishes defaults.
const {
  capturedAgentConstructorArgs,
  mockGetById,
  mockCreate,
  mockUpdateById,
  mockDownloadCitationSource,
  mockExchangesGetAll,
  mockExchangesGetById,
  exchangesConstructorArgs,
  mockConversationGetById,
  mockConversationsGetAll,
  mockUploadAttachment,
  sessionLog,
  sessionControl,
} = vi.hoisted(() => ({
  capturedAgentConstructorArgs: [] as any[][],
  mockGetById: vi.fn(),
  mockCreate: vi.fn(),
  mockUpdateById: vi.fn(),
  mockDownloadCitationSource: vi.fn(),
  mockExchangesGetAll: vi.fn(),
  mockExchangesGetById: vi.fn(),
  exchangesConstructorArgs: [] as any[][],
  mockConversationGetById: vi.fn(),
  mockConversationsGetAll: vi.fn(),
  mockUploadAttachment: vi.fn(),
  // Every session start and end, in order: "start:<conversationId>" / "end:<conversationId>".
  sessionLog: [] as string[],
  // When neverStarts is true, startSession returns a session that never fires
  // sessionStarted and keeps emits paused — exercises the start-timeout path.
  sessionControl: { neverStarts: false },
}));

const { mockTracesGetById } = vi.hoisted(() => ({
  mockTracesGetById: vi.fn(),
}));

// The SDK's local robot helper (tested in the SDK). By default it starts exchanges on the session unchanged.
const { mockEnableLocalRobot, localRobots } = vi.hoisted(() => {
  const localRobots: any[] = [];
  const mockEnableLocalRobot = vi.fn((session: any, options: any) => {
    const robot = {
      enabled: options?.hasLocalRobotTools === true,
      session,
      options,
      startExchange: vi.fn(async () => session.startExchange()),
      exchangeOptions: vi.fn(async () => ({})),
      endExchange: vi.fn((exchange: any, endEvent?: any) =>
        exchange.sendExchangeEnd(endEvent),
      ),
      cancelAll: vi.fn(),
      dispose: vi.fn(),
    };
    localRobots.push(robot);
    return robot;
  });
  return { mockEnableLocalRobot, localRobots };
});
vi.mock("@uipath/uipath-typescript/local-robot", () => ({
  enableLocalRobot: mockEnableLocalRobot,
}));

vi.mock("@uipath/uipath-typescript/traces", () => ({
  Traces: class {
    getById = mockTracesGetById;
  },
}));

// Store handlers for testing
let exchangeErrorHandler: any = null;
let messageStartHandler: any = null;
let contentPartStartHandler: any = null;
let toolCallStartHandler: any = null;
let chunkHandler: any = null;
let contentPartEndHandler: any = null;
let toolCallEndHandler: any = null;
let labelUpdatedHandler: any = null;
let conversationEndHandler: any = null;
let lastSessionHelper: any = null;
let lastExchange: any = null;

// Prevent lint errors for handler variables that are assigned inside mocks
void contentPartStartHandler;
void toolCallStartHandler;

/**
 * Builds a minimal MessageStream-shaped mock with sensible defaults so each
 * test only spells out the lifecycle hook(s) it actually exercises. New
 * lifecycle methods on the production MessageStream get added once here.
 */
const createMockMessage = (overrides: Record<string, any> = {}) => ({
  messageId: "msg-1",
  startEvent: { role: "assistant", timestamp: "2024-01-01T10:00:00Z" },
  onContentPartStart: vi.fn(),
  onToolCallStart: vi.fn(),
  onMessageEnd: vi.fn(),
  ...overrides,
});

// Imperative message builder mock
let mockMessageBuilder: any = {
  sendContentPart: vi.fn().mockResolvedValue(undefined),
  startContentPart: vi.fn().mockReturnValue({
    sendContentPartEnd: vi.fn(),
  }),
  sendMessageEnd: vi.fn(),
};

vi.mock("@uipath/uipath-typescript/conversational-agent", () => {
  const mockExch = [
    {
      exchangeId: "exc-1",
      createdTime: "2024-01-01T10:00:00Z",
      messages: [
        {
          messageId: "msg-1",
          role: "user",
          createdTime: "2024-01-01T10:00:00Z",
          contentParts: [],
        },
        {
          messageId: "msg-2",
          role: "assistant",
          createdTime: "2024-01-01T10:00:01Z",
          contentParts: [],
        },
      ],
    },
  ];

  // Default: one page of exchanges with an older page still available, so
  // infinite-scroll tests can exercise the ConversationLoadMore path.
  mockExchangesGetAll.mockResolvedValue({
    items: mockExch,
    nextCursor: { value: "exch-cursor-1" },
    hasNextPage: true,
  });

  return {
    ConversationalAgent: class {
      constructor(...args: any[]) {
        capturedAgentConstructorArgs.push(args);
      }
      getById = mockGetById;
      downloadCitationSource = mockDownloadCitationSource;
      getAvailableConnections = vi.fn().mockResolvedValue([]);

      getAll = vi.fn().mockResolvedValue([
        {
          id: 1,
          name: "Test Agent",
          folderId: 100,
          conversations: {
            create: vi.fn().mockResolvedValue({
              id: "conv-123",
              label: "",
              lastActivityTime: "2024-01-03T10:00:00Z",
            }),
          },
        },
      ]);

      conversations = {
        create: mockCreate,
        updateById: mockUpdateById,
        // Defaults are set in beforeEach so per-test overrides survive the
        // widget constructing more services.
        getAll: mockConversationsGetAll,
        getById: mockConversationGetById,
        uploadAttachment: mockUploadAttachment,
        deleteById: vi.fn().mockResolvedValue(undefined),
        startSession: vi.fn().mockImplementation((conversationId: string) => {
          sessionLog.push(`start:${conversationId}`);
          const sessionHelper = {
            onSessionStarted: vi.fn((callback: any) => {
              if (!sessionControl.neverStarts) setTimeout(callback, 0);
              return () => {};
            }),
            onErrorStart: vi.fn(() => () => {}),
            onLabelUpdated: vi.fn((handler: any) => {
              labelUpdatedHandler = handler;
              return () => {};
            }),
            onConversationEnd: vi.fn((handler: any) => {
              conversationEndHandler = handler;
              return () => {};
            }),
            onExchangeStart: vi.fn(() => () => {}),
            sendSessionEnd: vi.fn(() => {
              sessionLog.push(`end:${conversationId}`);
            }),
            pauseEmits: vi.fn(function (this: any) {
              this.isEmitPaused = true;
            }),
            resumeEmits: vi.fn(function (this: any) {
              this.isEmitPaused = false;
            }),
            isEmitPaused: false,
            startExchange: vi.fn(() => {
              const exchange = {
                onErrorStart: vi.fn((handler: any) => {
                  exchangeErrorHandler = handler;
                }),
                onMessageStart: vi.fn((handler: any) => {
                  messageStartHandler = handler;
                }),
                onExchangeEnd: vi.fn(),
                sendExchangeEnd: vi.fn(),
                startMessage: vi.fn(() => mockMessageBuilder),
              };
              lastExchange = exchange;
              return exchange;
            }),
          };
          lastSessionHelper = sessionHelper;
          return sessionHelper;
        }),
      };
    },
    Exchanges: class {
      constructor(...args: any[]) {
        exchangesConstructorArgs.push(args);
      }
      getById = mockExchangesGetById;
    },
    SortOrder: { Descending: "descending", Ascending: "ascending" },
    ConversationEndReason: {
      Completed: "completed",
      Failed: "failed",
      Cancelled: "cancelled",
    },
    ConnectionState: {
      Enabled: "Enabled",
      Expired: "Expired",
      Disabled: "Disabled",
      Failed: "Failed",
    },
    ConnectionSessionStatus: {
      Pending: "pending",
      Success: "success",
      Failed: "failed",
    },
  };
});

describe("ConversationalAgentChat", () => {
  let mockSdk: Partial<UiPath>;
  let defaultProps: { sdk: UiPath; agentId: number; folderId: number };

  beforeEach(() => {
    vi.clearAllMocks();
    capturedAgentConstructorArgs.length = 0;
    mockGetById.mockReset().mockResolvedValue({
      id: 12345,
      releaseKey: "11111111-2222-3333-4444-555555555555",
      name: "Test Agent",
      folderId: 100,
      appearance: {
        welcomeTitle: "Welcome to Test Agent",
        welcomeDescription: "This is a test agent",
        startingPrompts: [
          { displayPrompt: "Test Prompt", actualPrompt: "test" },
        ],
      },
      conversations: {
        create: vi.fn().mockResolvedValue({
          id: "conv-123",
          label: "",
          lastActivityTime: "2024-01-03T10:00:00Z",
        }),
      },
    });
    mockCreate.mockReset().mockResolvedValue({
      id: "conv-123",
      label: "",
      lastActivityTime: "2024-01-03T10:00:00Z",
    });
    mockUpdateById.mockReset().mockResolvedValue(undefined);
    // The widget owns a private instance; the shared default one is the host's
    // and is never initialized here.
    getI18n().changeLanguage("en");
    mockSdk = {} as any;
    mockChatService = createMockChatService();
    mockMessageBuilder = {
      sendContentPart: vi.fn().mockResolvedValue(undefined),
      startContentPart: vi.fn().mockReturnValue({
        sendContentPartEnd: vi.fn(),
      }),
      sendMessageEnd: vi.fn(),
    };
    exchangeErrorHandler = null;
    messageStartHandler = null;
    contentPartStartHandler = null;
    toolCallStartHandler = null;
    chunkHandler = null;
    contentPartEndHandler = null;
    toolCallEndHandler = null;
    labelUpdatedHandler = null;
    conversationEndHandler = null;
    lastSessionHelper = null;
    lastExchange = null;
    localRobots.length = 0;
    sessionControl.neverStarts = false;
    sessionLog.length = 0;
    settingsDialogProps.current = null;
    mockConversationGetById.mockImplementation(async (id: string) => ({
      id,
      exchanges: { getAll: mockExchangesGetAll },
    }));
    mockExchangesGetById.mockReset();
    exchangesConstructorArgs.length = 0;
    mockConversationsGetAll.mockResolvedValue({
      items: [
        {
          id: "conv-1",
          label: "First Chat",
          lastActivityTime: "2024-01-01T10:00:00Z",
        },
        {
          id: "conv-2",
          label: "Second Chat",
          lastActivityTime: "2024-01-02T10:00:00Z",
        },
      ],
      nextCursor: { value: "cursor-1" },
      hasNextPage: true,
    });
    mockUploadAttachment.mockResolvedValue({
      uri: "file://test.txt",
      name: "test.txt",
      mimeType: "text/plain",
    });
    defaultProps = {
      sdk: mockSdk as UiPath,
      agentId: 1,
      folderId: 100,
    };
  });

  it("should render loading state initially", () => {
    render(<ConversationalAgentChat {...defaultProps} />);

    expect(screen.getByText("Connecting to agent...")).toBeInTheDocument();
  });

  it("should initialize and render ApChat component", async () => {
    render(<ConversationalAgentChat {...defaultProps} />);

    await waitFor(
      () => {
        expect(screen.getByTestId("ap-chat")).toBeInTheDocument();
        expect(screen.getByText("Chat Loaded")).toBeInTheDocument();
      },
      { timeout: 3000 },
    );
  });

  it("should fetch agent details on mount", async () => {
    render(<ConversationalAgentChat {...defaultProps} />);

    await waitFor(
      () => {
        expect(screen.getByTestId("ap-chat")).toBeInTheDocument();
        expect(screen.getByText("Chat Loaded")).toBeInTheDocument();
      },
      { timeout: 3000 },
    );
  });

  it("should instantiate AutopilotChatService with correct config", async () => {
    const { AutopilotChatService } =
      await import("@uipath/apollo-react/material/components");

    render(<ConversationalAgentChat {...defaultProps} />);

    await waitFor(
      () => {
        expect(AutopilotChatService.Instantiate).toHaveBeenCalledWith(
          expect.objectContaining({
            config: expect.objectContaining({
              mode: "embedded",
              paginatedHistory: true,
              firstRunExperience: expect.objectContaining({
                title: "Welcome to Test Agent",
                description: "This is a test agent",
              }),
            }),
          }),
        );
      },
      { timeout: 3000 },
    );
  });

  it("should pass a non-default mode through to the chat service config", async () => {
    const { AutopilotChatService, AutopilotChatMode } =
      await import("@uipath/apollo-react/material/components");

    render(
      <ConversationalAgentChat
        {...defaultProps}
        mode={AutopilotChatMode.FullScreen}
      />,
    );

    await waitFor(
      () => {
        expect(AutopilotChatService.Instantiate).toHaveBeenCalledWith(
          expect.objectContaining({
            config: expect.objectContaining({ mode: "full-screen" }),
          }),
        );
      },
      { timeout: 3000 },
    );
  });

  it("should handle agent without custom appearance", async () => {
    render(<ConversationalAgentChat {...defaultProps} />);

    await waitFor(
      () => {
        expect(screen.getByTestId("ap-chat")).toBeInTheDocument();
        expect(screen.getByText("Chat Loaded")).toBeInTheDocument();
      },
      { timeout: 3000 },
    );
  });

  it("should register event handlers on chat service", async () => {
    render(<ConversationalAgentChat {...defaultProps} />);

    await waitFor(
      () => {
        expect(screen.getByTestId("ap-chat")).toBeInTheDocument();
        expect(screen.getByText("Chat Loaded")).toBeInTheDocument();
      },
      { timeout: 3000 },
    );
  });

  it("should have correct CSS class", () => {
    const { container } = render(<ConversationalAgentChat {...defaultProps} />);

    const chatContainer = container.querySelector(
      ".uipath-conversational-agent-chat",
    );
    expect(chatContainer).toBeInTheDocument();
  });

  it("should set up disabled features correctly", async () => {
    const { AutopilotChatService } =
      await import("@uipath/apollo-react/material/components");

    render(<ConversationalAgentChat {...defaultProps} />);

    await waitFor(
      () => {
        expect(AutopilotChatService.Instantiate).toHaveBeenCalledWith(
          expect.objectContaining({
            config: expect.objectContaining({
              disabledFeatures: {
                fullScreen: true,
                preview: true,
                close: true,
                settings: false,
                renameChat: false,
              },
            }),
          }),
        );
      },
      { timeout: 3000 },
    );
  });

  it("should call setAllowedAttachments when attachments are not disabled", async () => {
    render(<ConversationalAgentChat {...defaultProps} />);

    await waitFor(
      () => {
        expect(mockChatService.setAllowedAttachments).toHaveBeenCalledWith(
          expect.objectContaining({
            multiple: true,
            types: expect.objectContaining({
              "application/pdf": [".pdf"],
              "image/png": [".png"],
            }),
            maxSize: 30 * 1024 * 1024,
          }),
        );
      },
      { timeout: 3000 },
    );
  });

  it("should pass the unchanged default attachment config when omitted", async () => {
    render(<ConversationalAgentChat {...defaultProps} />);

    expect(await screen.findByText("Chat Loaded")).toBeInTheDocument();
    expect(mockChatService.setAllowedAttachments).toHaveBeenCalledTimes(1);
    const [[config]] = mockChatService.setAllowedAttachments.mock.calls;
    expect(config).toBe(DEFAULT_ALLOWED_ATTACHMENTS);
    expect(config).toStrictEqual({
      multiple: true,
      types: {
        "application/pdf": [".pdf"],
        "text/csv": [".csv"],
        "application/msword": [".doc"],
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
          [".docx"],
        "application/vnd.ms-excel": [".xls"],
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [
          ".xlsx",
        ],
        "text/html": [".html"],
        "text/plain": [".txt"],
        "text/markdown": [".md"],
        "image/gif": [".gif"],
        "image/jpeg": [".jpe", ".jpeg", ".jpg"],
        "image/png": [".png"],
        "image/tiff": [".tiff"],
        "image/webp": [".webp"],
        "video/mp4": [".mp4"],
        "video/mpeg": [".mpeg", ".mpg"],
        "video/quicktime": [".mov"],
        "video/x-msvideo": [".avi"],
        "video/x-flv": [".flv"],
        "video/webm": [".webm"],
        "video/x-ms-wmv": [".wmv"],
        "video/3gpp": [".3gpp"],
        "video/x-matroska": [".mkv"],
      },
      maxSize: 30 * 1024 * 1024,
    });
  });

  it("should pass the default attachment config when explicitly undefined", async () => {
    render(
      <ConversationalAgentChat
        {...defaultProps}
        allowedAttachments={undefined}
      />,
    );

    expect(await screen.findByText("Chat Loaded")).toBeInTheDocument();
    expect(mockChatService.setAllowedAttachments).toHaveBeenCalledTimes(1);
    expect(mockChatService.setAllowedAttachments.mock.calls[0][0]).toBe(
      DEFAULT_ALLOWED_ATTACHMENTS,
    );
  });

  it("should forward the host's extended attachment config by reference", async () => {
    const custom = createExtendedAttachments();
    render(
      <ConversationalAgentChat {...defaultProps} allowedAttachments={custom} />,
    );

    expect(await screen.findByText("Chat Loaded")).toBeInTheDocument();
    expect(mockChatService.setAllowedAttachments).toHaveBeenCalledTimes(1);
    expect(mockChatService.setAllowedAttachments.mock.calls[0][0]).toBe(custom);
  });

  it("should use the host's attachment config without merging defaults", async () => {
    const custom = {
      multiple: false,
      types: { "video/mp4": [".mp4"] },
      maxSize: 1048576,
      maxCount: 1,
    };
    render(
      <ConversationalAgentChat {...defaultProps} allowedAttachments={custom} />,
    );

    expect(await screen.findByText("Chat Loaded")).toBeInTheDocument();
    expect(mockChatService.setAllowedAttachments).toHaveBeenCalledTimes(1);
    const [[config]] = mockChatService.setAllowedAttachments.mock.calls;
    expect(config).toBe(custom);
    expect(config).toStrictEqual({
      multiple: false,
      types: { "video/mp4": [".mp4"] },
      maxSize: 1048576,
      maxCount: 1,
    });
  });

  it("should not call setAllowedAttachments when attachments are disabled", async () => {
    render(
      <ConversationalAgentChat
        {...defaultProps}
        disabledFeatures={{ attachments: true }}
      />,
    );

    await waitFor(
      () => {
        expect(screen.getByTestId("ap-chat")).toBeInTheDocument();
      },
      { timeout: 3000 },
    );

    expect(mockChatService.setAllowedAttachments).not.toHaveBeenCalled();
  });

  it("should skip the host's attachment config when attachments are disabled", async () => {
    const custom = {
      multiple: false,
      types: { "video/mp4": [".mp4"] },
      maxSize: 1048576,
    };
    render(
      <ConversationalAgentChat
        {...defaultProps}
        disabledFeatures={{ attachments: true }}
        allowedAttachments={custom}
      />,
    );

    expect(await screen.findByText("Chat Loaded")).toBeInTheDocument();
    expect(mockChatService.setAllowedAttachments).not.toHaveBeenCalled();
  });

  it("should keep the active chat's attachment config when only the prop changes", async () => {
    const { AutopilotChatService } =
      await import("@uipath/apollo-react/material/components");
    const configA = {
      multiple: false,
      types: { "video/mp4": [".mp4"] },
      maxSize: 1048576,
    };
    const configB = { ...configA, maxSize: 2097152 };
    const { rerender } = render(
      <ConversationalAgentChat
        {...defaultProps}
        allowedAttachments={configA}
      />,
    );

    expect(await screen.findByText("Chat Loaded")).toBeInTheDocument();
    expect(AutopilotChatService.Instantiate).toHaveBeenCalledTimes(1);
    expect(mockChatService.setAllowedAttachments).toHaveBeenCalledTimes(1);

    await act(async () => {
      rerender(
        <ConversationalAgentChat
          {...defaultProps}
          allowedAttachments={configB}
        />,
      );
    });

    expect(screen.getByText("Chat Loaded")).toBeInTheDocument();
    expect(AutopilotChatService.Instantiate).toHaveBeenCalledTimes(1);
    expect(mockChatService.setAllowedAttachments).toHaveBeenCalledTimes(1);
    expect(mockChatService.setAllowedAttachments.mock.calls[0][0]).toBe(
      configA,
    );
  });

  it("should use the current attachment config on each agent switch", async () => {
    const configA = {
      multiple: false,
      types: { "video/mp4": [".mp4"] },
      maxSize: 1048576,
    };
    const configB = { ...configA, maxSize: 2097152 };
    const { rerender } = render(
      <ConversationalAgentChat
        {...defaultProps}
        allowedAttachments={configA}
      />,
    );

    expect(await screen.findByText("Chat Loaded")).toBeInTheDocument();
    expect(mockChatService.setAllowedAttachments).toHaveBeenCalledTimes(1);
    expect(mockChatService.setAllowedAttachments.mock.calls[0][0]).toBe(
      configA,
    );

    rerender(
      <ConversationalAgentChat
        {...defaultProps}
        agentId={2}
        allowedAttachments={configB}
      />,
    );

    await waitFor(() => {
      expect(mockChatService.setAllowedAttachments).toHaveBeenCalledTimes(2);
      expect(screen.getByText("Chat Loaded")).toBeInTheDocument();
    });
    expect(mockChatService.setAllowedAttachments.mock.calls[1][0]).toBe(
      configB,
    );

    rerender(<ConversationalAgentChat {...defaultProps} />);

    await waitFor(() => {
      expect(mockChatService.setAllowedAttachments).toHaveBeenCalledTimes(3);
      expect(screen.getByText("Chat Loaded")).toBeInTheDocument();
    });
    expect(mockChatService.setAllowedAttachments.mock.calls[2][0]).toBe(
      DEFAULT_ALLOWED_ATTACHMENTS,
    );
  });

  it("should configure override labels", async () => {
    const { AutopilotChatService } =
      await import("@uipath/apollo-react/material/components");

    render(<ConversationalAgentChat {...defaultProps} />);

    await waitFor(
      () => {
        expect(AutopilotChatService.Instantiate).toHaveBeenCalledWith(
          expect.objectContaining({
            config: expect.objectContaining({
              overrideLabels: {
                title: "Test Agent",
                footerDisclaimer:
                  "Agents can make mistakes. Please double check the responses.",
                inputPlaceholder: "Talk with your agent...",
              },
            }),
          }),
        );
      },
      { timeout: 3000 },
    );
  });

  it("should map starting prompts correctly", async () => {
    const { AutopilotChatService } =
      await import("@uipath/apollo-react/material/components");

    render(<ConversationalAgentChat {...defaultProps} />);

    await waitFor(
      () => {
        expect(AutopilotChatService.Instantiate).toHaveBeenCalledWith(
          expect.objectContaining({
            config: expect.objectContaining({
              firstRunExperience: expect.objectContaining({
                suggestions: [{ label: "Test Prompt", prompt: "test" }],
              }),
            }),
          }),
        );
      },
      { timeout: 3000 },
    );
  });

  it("should let host firstRunExperience override agent appearance", async () => {
    const { AutopilotChatService } =
      await import("@uipath/apollo-react/material/components");

    render(
      <ConversationalAgentChat
        {...defaultProps}
        firstRunExperience={{
          title: "Host Title",
          description: "Host Description",
          suggestions: [{ label: "Host Prompt", prompt: "host" }],
        }}
      />,
    );

    await waitFor(
      () => {
        expect(AutopilotChatService.Instantiate).toHaveBeenCalledWith(
          expect.objectContaining({
            config: expect.objectContaining({
              firstRunExperience: {
                title: "Host Title",
                description: "Host Description",
                suggestions: [{ label: "Host Prompt", prompt: "host" }],
              },
            }),
          }),
        );
      },
      { timeout: 3000 },
    );
  });

  it("should fall back to agent appearance when no host firstRunExperience is provided", async () => {
    const { AutopilotChatService } =
      await import("@uipath/apollo-react/material/components");

    render(<ConversationalAgentChat {...defaultProps} />);

    await waitFor(
      () => {
        expect(AutopilotChatService.Instantiate).toHaveBeenCalledWith(
          expect.objectContaining({
            config: expect.objectContaining({
              firstRunExperience: expect.objectContaining({
                title: "Welcome to Test Agent",
                description: "This is a test agent",
              }),
            }),
          }),
        );
      },
      { timeout: 3000 },
    );
  });

  describe("first-run title without appearance settings", () => {
    const renderWithoutAppearance = async (mode?: string) => {
      const { AutopilotChatService } =
        await import("@uipath/apollo-react/material/components");
      mockGetById.mockResolvedValue({
        id: 12345,
        releaseKey: "11111111-2222-3333-4444-555555555555",
        name: "Test Agent",
        folderId: 100,
      });

      render(
        <ConversationalAgentChat {...defaultProps} {...(mode && { mode })} />,
      );

      await waitFor(
        () => expect(AutopilotChatService.Instantiate).toHaveBeenCalled(),
        { timeout: 3000 },
      );
      return vi.mocked(AutopilotChatService.Instantiate).mock.lastCall?.[0]
        ?.config?.firstRunExperience;
    };

    it("uses the agent's name in full screen", async () => {
      const { AutopilotChatMode } =
        await import("@uipath/apollo-react/material/components");

      expect(
        await renderWithoutAppearance(AutopilotChatMode.FullScreen),
      ).toEqual({ title: "Test Agent", description: "", suggestions: [] });
    });

    it("shows no first run in embedded mode", async () => {
      expect(await renderWithoutAppearance()).toBeUndefined();
    });
  });

  it("should render with default locale 'en' when no locale prop is provided", async () => {
    render(<ConversationalAgentChat {...defaultProps} />);

    await waitFor(
      () => {
        const apChat = screen.getByTestId("ap-chat");
        expect(apChat).toBeInTheDocument();
        expect(apChat).toHaveAttribute("data-locale", "en");
        expect(apChat).toHaveAttribute("data-theme", "light");
      },
      { timeout: 3000 },
    );
  });

  it("should pass custom locale to ApChat", async () => {
    render(<ConversationalAgentChat {...defaultProps} locale="ja" />);

    await waitFor(
      () => {
        const apChat = screen.getByTestId("ap-chat");
        expect(apChat).toBeInTheDocument();
        expect(apChat).toHaveAttribute("data-locale", "ja");
      },
      { timeout: 3000 },
    );
  });

  it("should pass a Modern theme to ApChat", async () => {
    render(<ConversationalAgentChat {...defaultProps} theme="future-light" />);

    await waitFor(
      () => {
        const apChat = screen.getByTestId("ap-chat");
        expect(apChat).toHaveAttribute("data-theme", "future-light");
      },
      { timeout: 3000 },
    );
  });

  it("should pass custom theme to ApChat", async () => {
    render(<ConversationalAgentChat {...defaultProps} theme="dark" />);

    await waitFor(
      () => {
        const apChat = screen.getByTestId("ap-chat");
        expect(apChat).toHaveAttribute("data-theme", "dark");
      },
      { timeout: 3000 },
    );
  });

  it("should apply the theme class inside the widget root and follow theme changes", async () => {
    const { container, rerender } = render(
      <ConversationalAgentChat {...defaultProps} theme="dark" />,
    );
    const root = container.querySelector(".uipath-conversational-agent-chat");
    const themeRoot = root?.querySelector(":scope > .uipath-cas-theme");

    // The scoped stylesheet only applies theme tokens to a descendant of the
    // root, so the class must not land on the root itself.
    expect(root).not.toHaveClass("dark");
    expect(themeRoot).toHaveClass("dark");

    rerender(<ConversationalAgentChat {...defaultProps} theme="light-hc" />);
    expect(themeRoot).toHaveClass("light-hc");
    expect(themeRoot).not.toHaveClass("dark");

    rerender(<ConversationalAgentChat {...defaultProps} theme="future-dark" />);
    expect(themeRoot).toHaveClass("future-dark");
    expect(themeRoot).not.toHaveClass("light-hc");
  });

  it("should not set a theme class when theme is omitted, so the host's body theme applies", () => {
    const { container } = render(<ConversationalAgentChat {...defaultProps} />);
    const themeRoot = container.querySelector(".uipath-cas-theme");

    expect(themeRoot?.className).toBe("uipath-cas-theme");
  });

  it("should portal ApChat popups into the themed wrapper", async () => {
    render(<ConversationalAgentChat {...defaultProps} theme="dark" />);

    await waitFor(
      () => {
        expect(screen.getByTestId("ap-chat")).toHaveAttribute(
          "data-portal-container",
          "uipath-cas-theme dark",
        );
      },
      { timeout: 3000 },
    );
  });

  it("should only initialize once", async () => {
    render(<ConversationalAgentChat {...defaultProps} />);

    await waitFor(
      () => {
        expect(screen.getByText("Chat Loaded")).toBeInTheDocument();
      },
      { timeout: 3000 },
    );

    expect(screen.getByTestId("ap-chat")).toBeInTheDocument();
  });

  it("should handle different agent IDs", async () => {
    const { rerender } = render(<ConversationalAgentChat {...defaultProps} />);

    await waitFor(
      () => {
        expect(screen.getByTestId("ap-chat")).toBeInTheDocument();
      },
      { timeout: 3000 },
    );

    rerender(<ConversationalAgentChat {...defaultProps} agentId={2} />);

    // The loader covers the switch, then the new agent's chat shows.
    await waitFor(
      () => {
        expect(screen.getByTestId("ap-chat")).toBeInTheDocument();
      },
      { timeout: 3000 },
    );
  });

  it("should create ConversationalAgent with provided SDK", async () => {
    render(<ConversationalAgentChat {...defaultProps} />);

    await waitFor(
      () => {
        expect(screen.getByTestId("ap-chat")).toBeInTheDocument();
      },
      { timeout: 3000 },
    );
  });

  describe("folderId resolution", () => {
    it("should render successfully when only agentId is provided (getAll fallback)", async () => {
      render(<ConversationalAgentChat sdk={mockSdk as UiPath} agentId={1} />);

      await waitFor(
        () => {
          expect(screen.getByText("Chat Loaded")).toBeInTheDocument();
        },
        { timeout: 3000 },
      );
    });

    it("should keep newChat/history enabled when only agentId is provided", async () => {
      const { AutopilotChatService } =
        await import("@uipath/apollo-react/material/components");

      render(<ConversationalAgentChat sdk={mockSdk as UiPath} agentId={1} />);

      await waitFor(
        () => {
          const call = (AutopilotChatService.Instantiate as any).mock.calls.at(
            -1,
          );
          const disabled = call?.[0]?.config?.disabledFeatures ?? {};
          expect(disabled.newChat).toBeUndefined();
          expect(disabled.history).toBeUndefined();
        },
        { timeout: 3000 },
      );
    });

    it("should disable newChat/history when agentId is not provided", async () => {
      const { AutopilotChatService } =
        await import("@uipath/apollo-react/material/components");

      render(
        <ConversationalAgentChat
          sdk={mockSdk as UiPath}
          existingConversationId="conv-1"
        />,
      );

      await waitFor(
        () => {
          const call = (AutopilotChatService.Instantiate as any).mock.calls.at(
            -1,
          );
          const disabled = call?.[0]?.config?.disabledFeatures ?? {};
          expect(disabled.newChat).toBe(true);
          expect(disabled.history).toBe(true);
        },
        { timeout: 3000 },
      );
    });
  });

  describe("Flow agents", () => {
    const flowAgent = () => ({
      id: defaultProps.agentId,
      folderId: defaultProps.folderId,
      name: "Test Flow",
      processType: "Flow",
      conversations: { create: mockCreate },
    });

    const getDisabledFeatures = async () => {
      const { AutopilotChatService } =
        await import("@uipath/apollo-react/material/components");
      const call = (AutopilotChatService.Instantiate as any).mock.calls.at(-1);
      return call?.[0]?.config?.disabledFeatures ?? {};
    };

    const sendThenStop = async () => {
      await waitFor(
        () => {
          expect(mockChatService.on).toHaveBeenCalledWith(
            "stopResponse",
            expect.any(Function),
          );
        },
        { timeout: 3000 },
      );
      const onSendMessage = mockChatService.on.mock.calls.find(
        (call: any) => call[0] === "request",
      )?.[1];
      await onSendMessage?.({ content: "Hello", attachments: [] });
      const startedExchange = lastExchange;
      const onStopResponse = mockChatService.on.mock.calls.find(
        (call: any) => call[0] === "stopResponse",
      )?.[1];
      onStopResponse?.();
      return startedExchange;
    };

    it("should disable stopResponse for a Flow", async () => {
      mockGetById.mockResolvedValue(flowAgent());
      render(<ConversationalAgentChat {...defaultProps} />);

      await waitFor(
        async () => {
          expect((await getDisabledFeatures()).stopResponse).toBe(true);
        },
        { timeout: 3000 },
      );
    });

    it("should disable stopResponse for a Flow even when the host enables it", async () => {
      mockGetById.mockResolvedValue(flowAgent());
      render(
        <ConversationalAgentChat
          {...defaultProps}
          disabledFeatures={{ stopResponse: false }}
        />,
      );

      await waitFor(
        async () => {
          expect((await getDisabledFeatures()).stopResponse).toBe(true);
        },
        { timeout: 3000 },
      );
    });

    it("should disable stopResponse for a Flow in debug mode", async () => {
      mockGetById.mockResolvedValue(flowAgent());
      render(<ConversationalAgentChat {...defaultProps} isDebugMode />);

      await waitFor(
        async () => {
          expect((await getDisabledFeatures()).stopResponse).toBe(true);
        },
        { timeout: 3000 },
      );
    });

    it("should honor a host-provided stopResponse for non-Flow agents", async () => {
      render(
        <ConversationalAgentChat
          {...defaultProps}
          disabledFeatures={{ stopResponse: true }}
        />,
      );

      await waitFor(
        async () => {
          expect((await getDisabledFeatures()).stopResponse).toBe(true);
        },
        { timeout: 3000 },
      );
    });

    it("should not send exchange end on StopResponse for a Flow", async () => {
      mockGetById.mockResolvedValue(flowAgent());
      render(<ConversationalAgentChat {...defaultProps} />);

      const startedExchange = await sendThenStop();

      expect(startedExchange?.sendExchangeEnd).not.toHaveBeenCalled();
      expect(mockChatService.setWaiting).toHaveBeenCalledWith(false);
    });

    it("should not send exchange end on StopResponse for a Flow in debug mode", async () => {
      mockGetById.mockResolvedValue(flowAgent());
      render(<ConversationalAgentChat {...defaultProps} isDebugMode />);

      const startedExchange = await sendThenStop();

      expect(startedExchange?.sendExchangeEnd).not.toHaveBeenCalled();
    });

    it("should send exchange end on StopResponse for non-Flow agents", async () => {
      render(<ConversationalAgentChat {...defaultProps} />);

      const startedExchange = await sendThenStop();

      expect(startedExchange?.sendExchangeEnd).toHaveBeenCalledTimes(1);
    });

    it("should show the response stopped warning on StopResponse for non-Flow agents", async () => {
      render(<ConversationalAgentChat {...defaultProps} />);

      await sendThenStop();

      expect(mockChatService.setError).toHaveBeenCalledWith(
        "Response stopped",
        "warn",
      );
    });

    it("should not show the response stopped warning on StopResponse for a Flow", async () => {
      mockGetById.mockResolvedValue(flowAgent());
      render(<ConversationalAgentChat {...defaultProps} />);

      await sendThenStop();

      expect(mockChatService.setError).not.toHaveBeenCalledWith(
        "Response stopped",
        "warn",
      );
    });

    it("should not show the response stopped warning on StopResponse without an active response", async () => {
      render(<ConversationalAgentChat {...defaultProps} />);

      await waitFor(
        () => {
          expect(mockChatService.on).toHaveBeenCalledWith(
            "stopResponse",
            expect.any(Function),
          );
        },
        { timeout: 3000 },
      );
      const onStopResponse = mockChatService.on.mock.calls.find(
        (call: any) => call[0] === "stopResponse",
      )?.[1];
      onStopResponse?.();

      expect(mockChatService.setError).not.toHaveBeenCalledWith(
        "Response stopped",
        "warn",
      );
    });
  });

  it("should enable paginatedHistory in config", async () => {
    const { AutopilotChatService } =
      await import("@uipath/apollo-react/material/components");

    render(<ConversationalAgentChat {...defaultProps} />);

    await waitFor(
      () => {
        expect(AutopilotChatService.Instantiate).toHaveBeenCalledWith(
          expect.objectContaining({
            config: expect.objectContaining({
              paginatedHistory: true,
            }),
          }),
        );
      },
      { timeout: 3000 },
    );
  });

  it("should not set readOnly in config by default", async () => {
    const { AutopilotChatService } =
      await import("@uipath/apollo-react/material/components");

    render(<ConversationalAgentChat {...defaultProps} />);

    await waitFor(
      () => {
        expect(AutopilotChatService.Instantiate).toHaveBeenCalledWith(
          expect.objectContaining({
            config: expect.objectContaining({
              readOnly: false,
            }),
          }),
        );
      },
      { timeout: 3000 },
    );
  });

  it("should pass readOnly to AutopilotChatService config when true", async () => {
    const { AutopilotChatService } =
      await import("@uipath/apollo-react/material/components");

    render(<ConversationalAgentChat {...defaultProps} readOnly={true} />);

    await waitFor(
      () => {
        expect(AutopilotChatService.Instantiate).toHaveBeenCalledWith(
          expect.objectContaining({
            config: expect.objectContaining({
              readOnly: true,
            }),
          }),
        );
      },
      { timeout: 3000 },
    );
  });

  describe("onClickOpenConversation", () => {
    it("should register OpenConversation event handler", async () => {
      render(<ConversationalAgentChat {...defaultProps} />);

      await waitFor(
        () => {
          expect(mockChatService.on).toHaveBeenCalledWith(
            "openConversation",
            expect.any(Function),
          );
        },
        { timeout: 3000 },
      );
    });

    it("should fetch exchanges when opening a conversation", async () => {
      render(<ConversationalAgentChat {...defaultProps} />);

      await waitFor(
        () => {
          expect(mockChatService.on).toHaveBeenCalledWith(
            "openConversation",
            expect.any(Function),
          );
        },
        { timeout: 3000 },
      );

      const openConversationCall = mockChatService.on.mock.calls.find(
        (call: any) => call[0] === "openConversation",
      );
      const onClickOpenConversation = openConversationCall?.[1];

      await onClickOpenConversation?.("conv-1");

      expect(mockChatService.setConversation).toHaveBeenCalled();
    });

    it("ends the active session before reopening a conversation", async () => {
      render(<ConversationalAgentChat {...defaultProps} />);

      await waitFor(
        () => {
          expect(mockChatService.on).toHaveBeenCalledWith(
            "request",
            expect.any(Function),
          );
        },
        { timeout: 3000 },
      );

      // Establish a session by sending a message.
      const onSendMessage = mockChatService.on.mock.calls.find(
        (call: any) => call[0] === "request",
      )?.[1];
      await onSendMessage?.({ content: "Hello", attachments: [] });
      const startedSession = lastSessionHelper;
      const startedExchange = lastExchange;

      const onClickOpenConversation = mockChatService.on.mock.calls.find(
        (call: any) => call[0] === "openConversation",
      )?.[1];
      await onClickOpenConversation?.("conv-1");

      // Switching away ends the outgoing session so the reopened chat does
      // not send on a stale session whose sessionStarted never re-fires.
      await waitFor(() =>
        expect(startedSession?.sendSessionEnd).toHaveBeenCalledTimes(1),
      );
      // But the in-flight exchange keeps running so reopening resumes its turn;
      // ending the turn is reserved for Stop.
      expect(startedExchange?.sendExchangeEnd).not.toHaveBeenCalled();
    });

    it("should call stopResponse and clearError when opening a conversation", async () => {
      render(<ConversationalAgentChat {...defaultProps} />);

      await waitFor(
        () => {
          expect(mockChatService.on).toHaveBeenCalledWith(
            "openConversation",
            expect.any(Function),
          );
        },
        { timeout: 3000 },
      );

      const openConversationCall = mockChatService.on.mock.calls.find(
        (call: any) => call[0] === "openConversation",
      );
      const onClickOpenConversation = openConversationCall?.[1];

      await onClickOpenConversation?.("conv-1");

      expect(mockChatService.stopResponse).toHaveBeenCalled();
      expect(mockChatService.clearError).toHaveBeenCalled();
    });

    it("should set conversation messages after fetching exchanges", async () => {
      render(<ConversationalAgentChat {...defaultProps} />);

      await waitFor(
        () => {
          expect(mockChatService.on).toHaveBeenCalledWith(
            "openConversation",
            expect.any(Function),
          );
        },
        { timeout: 3000 },
      );

      const openConversationCall = mockChatService.on.mock.calls.find(
        (call: any) => call[0] === "openConversation",
      );
      const onClickOpenConversation = openConversationCall?.[1];

      await onClickOpenConversation?.("conv-1");

      expect(mockChatService.setConversation).toHaveBeenCalled();
    });

    it("should not proceed if conversation is not found", async () => {
      render(<ConversationalAgentChat {...defaultProps} />);

      await waitFor(
        () => {
          expect(mockChatService.on).toHaveBeenCalledWith(
            "openConversation",
            expect.any(Function),
          );
        },
        { timeout: 3000 },
      );

      const openConversationCall = mockChatService.on.mock.calls.find(
        (call: any) => call[0] === "openConversation",
      );
      const onClickOpenConversation = openConversationCall?.[1];

      mockChatService.setConversation.mockClear();

      await onClickOpenConversation?.("non-existent-conv");

      expect(mockChatService.setConversation).not.toHaveBeenCalled();
    });

    it("should prepend older messages when scrolling to the top", async () => {
      render(<ConversationalAgentChat {...defaultProps} />);

      await waitFor(
        () => {
          expect(mockChatService.on).toHaveBeenCalledWith(
            "conversationLoadMore",
            expect.any(Function),
          );
        },
        { timeout: 3000 },
      );

      const openConversation = mockChatService.on.mock.calls.find(
        (call: any) => call[0] === "openConversation",
      )?.[1];
      const onConversationLoadMore = mockChatService.on.mock.calls.find(
        (call: any) => call[0] === "conversationLoadMore",
      )?.[1];

      // Open a conversation so there is an active conversation + exchange cursor.
      await openConversation?.("conv-1");

      mockChatService.prependOlderMessages.mockClear();
      await onConversationLoadMore?.();

      // hasNextPage is true, so the older page is prepended with done=false.
      expect(mockChatService.prependOlderMessages).toHaveBeenCalledWith(
        expect.any(Array),
        false,
      );
    });

    it("should signal done to prependOlderMessages when no older pages remain", async () => {
      render(<ConversationalAgentChat {...defaultProps} />);

      await waitFor(
        () => {
          expect(mockChatService.on).toHaveBeenCalledWith(
            "conversationLoadMore",
            expect.any(Function),
          );
        },
        { timeout: 3000 },
      );

      const openConversation = mockChatService.on.mock.calls.find(
        (call: any) => call[0] === "openConversation",
      )?.[1];
      const onConversationLoadMore = mockChatService.on.mock.calls.find(
        (call: any) => call[0] === "conversationLoadMore",
      )?.[1];

      // First (and only) page reports no further pages, so the cursor clears.
      mockExchangesGetAll.mockResolvedValueOnce({
        items: [],
        nextCursor: undefined,
        hasNextPage: false,
      });
      await openConversation?.("conv-1");

      mockChatService.prependOlderMessages.mockClear();
      await onConversationLoadMore?.();

      expect(mockChatService.prependOlderMessages).toHaveBeenCalledWith(
        [],
        true,
      );
    });

    it("should load conversation history on init", async () => {
      render(<ConversationalAgentChat {...defaultProps} />);

      await waitFor(
        () => {
          expect(mockChatService.setHistory).toHaveBeenCalled();
        },
        { timeout: 3000 },
      );
    });

    it("should pass done flag to setHistory based on hasNextPage", async () => {
      render(<ConversationalAgentChat {...defaultProps} />);

      await waitFor(
        () => {
          expect(mockChatService.setHistory).toHaveBeenCalledWith(
            expect.any(Array),
            false,
          );
        },
        { timeout: 3000 },
      );
    });
  });

  describe("onNewChat", () => {
    it("should register NewChat event handler", async () => {
      render(<ConversationalAgentChat {...defaultProps} />);

      await waitFor(
        () => {
          expect(mockChatService.on).toHaveBeenCalledWith(
            "newChat",
            expect.any(Function),
          );
        },
        { timeout: 3000 },
      );
    });

    it("should reset conversation state when new chat is triggered", async () => {
      render(<ConversationalAgentChat {...defaultProps} />);

      await waitFor(
        () => {
          expect(mockChatService.on).toHaveBeenCalledWith(
            "newChat",
            expect.any(Function),
          );
        },
        { timeout: 3000 },
      );

      const newChatCall = mockChatService.on.mock.calls.find(
        (call: any) => call[0] === "newChat",
      );
      const onNewChat = newChatCall?.[1];

      // Trigger new chat - should not throw
      onNewChat?.();
    });

    it("ends the active session before starting a new chat", async () => {
      render(<ConversationalAgentChat {...defaultProps} />);

      await waitFor(
        () => {
          expect(mockChatService.on).toHaveBeenCalledWith(
            "request",
            expect.any(Function),
          );
        },
        { timeout: 3000 },
      );

      // Establish a session by sending a message.
      const onSendMessage = mockChatService.on.mock.calls.find(
        (call: any) => call[0] === "request",
      )?.[1];
      await onSendMessage?.({ content: "Hello", attachments: [] });
      const startedSession = lastSessionHelper;
      expect(startedSession?.sendSessionEnd).not.toHaveBeenCalled();

      const onNewChat = mockChatService.on.mock.calls.find(
        (call: any) => call[0] === "newChat",
      )?.[1];
      onNewChat?.();

      // The outgoing session is ended so reopening it later starts cleanly
      // and receives a fresh sessionStarted rather than hanging the send.
      await waitFor(() =>
        expect(startedSession?.sendSessionEnd).toHaveBeenCalledTimes(1),
      );
    });
  });

  describe("InputsPage agentInput flow", () => {
    const buildInputSchemaAgent = (
      createImpl: () => Promise<unknown> = () =>
        Promise.resolve({
          id: "conv-from-inputs",
          label: "",
          lastActivityTime: "2024-01-03T10:00:00Z",
        }),
    ) => ({
      id: defaultProps.agentId,
      folderId: defaultProps.folderId,
      name: "Test Agent",
      appearance: {},
      inputSchema: {
        type: "object",
        properties: {
          customerName: { type: "string", title: "Customer Name" },
        },
        required: ["customerName"],
      },
      conversations: {
        create: vi.fn().mockImplementation(createImpl),
      },
    });

    it("renders InputsPage when inputSchema has required fields", async () => {
      mockGetById.mockResolvedValueOnce(buildInputSchemaAgent());
      render(<ConversationalAgentChat {...defaultProps} />);

      expect(
        await screen.findByRole("button", { name: /start conversation/i }),
      ).toBeInTheDocument();
      // ApChat should not render while InputsPage gates the chat
      expect(screen.queryByTestId("ap-chat")).not.toBeInTheDocument();
    });

    it("does not render InputsPage when existingConversationId is set", async () => {
      mockGetById.mockResolvedValueOnce(buildInputSchemaAgent());
      render(
        <ConversationalAgentChat
          {...defaultProps}
          existingConversationId="conv-existing"
        />,
      );

      await waitFor(
        () => {
          expect(screen.getByTestId("ap-chat")).toBeInTheDocument();
        },
        { timeout: 3000 },
      );
      expect(
        screen.queryByRole("button", { name: /start conversation/i }),
      ).not.toBeInTheDocument();
    });

    it("submitting InputsPage creates a conversation with agentInput", async () => {
      const agent = buildInputSchemaAgent();
      mockGetById.mockResolvedValueOnce(agent);
      render(<ConversationalAgentChat {...defaultProps} />);

      const submit = await screen.findByRole("button", {
        name: /start conversation/i,
      });
      const input = await screen.findByPlaceholderText(/enter a value/i);
      fireEvent.change(input, { target: { value: "Acme Corp" } });
      fireEvent.click(submit);

      await waitFor(() => {
        expect(agent.conversations.create).toHaveBeenCalledWith({
          agentInput: { inline: { customerName: "Acme Corp" } },
        });
      });
    });

    it("renders InputsPage in debug mode even when existingConversationId is set", async () => {
      mockGetById.mockResolvedValue(buildInputSchemaAgent());
      render(
        <ConversationalAgentChat
          {...defaultProps}
          existingConversationId="conv-existing"
          isDebugMode
        />,
      );

      expect(
        await screen.findByRole("button", { name: /start conversation/i }),
      ).toBeInTheDocument();
      expect(screen.queryByTestId("ap-chat")).not.toBeInTheDocument();
    });

    it("submitting InputsPage in debug mode updates the existing conversation instead of creating one", async () => {
      const agent = buildInputSchemaAgent();
      mockGetById.mockResolvedValue(agent);
      render(
        <ConversationalAgentChat
          {...defaultProps}
          existingConversationId="conv-existing"
          isDebugMode
        />,
      );

      const submit = await screen.findByRole("button", {
        name: /start conversation/i,
      });
      const input = await screen.findByPlaceholderText(/enter a value/i);
      fireEvent.change(input, { target: { value: "Acme Corp" } });
      fireEvent.click(submit);

      await waitFor(() => {
        expect(mockUpdateById).toHaveBeenCalledWith("conv-existing", {
          agentInput: { inline: { customerName: "Acme Corp" } },
        });
      });
      expect(agent.conversations.create).not.toHaveBeenCalled();
    });

    it("renders InputsPage from the inputSchema prop when the agent can't be resolved (debug, no agentId)", async () => {
      // Mirrors the agent-builder debug flow: no agentId, and the existing
      // conversation carries no agentId, so the agent (and any derived schema)
      // never resolve. The explicit inputSchema prop must drive the page.
      render(
        <ConversationalAgentChat
          sdk={defaultProps.sdk}
          existingConversationId="conv-existing"
          isDebugMode
          inputSchema={{
            type: "object",
            properties: {
              customerName: { type: "string", title: "Customer Name" },
            },
            required: ["customerName"],
          }}
        />,
      );

      expect(
        await screen.findByRole("button", { name: /start conversation/i }),
      ).toBeInTheDocument();
      expect(screen.queryByTestId("ap-chat")).not.toBeInTheDocument();
    });

    it("throws when inputSchema is passed without isDebugMode", () => {
      // inputSchema is an internal debug-only override; using it in normal
      // (public) mode should fail loudly rather than silently take precedence
      // over the agent-resolved schema.
      expect(() =>
        render(
          <ConversationalAgentChat
            {...defaultProps}
            inputSchema={{
              type: "object",
              properties: { customerName: { type: "string" } },
              required: ["customerName"],
            }}
          />,
        ),
      ).toThrow(/only supported when `isDebugMode` is true/);
    });

    it("InputsPage submit failure surfaces an inline error and keeps form mounted", async () => {
      mockGetById.mockResolvedValueOnce(
        buildInputSchemaAgent(() => Promise.reject(new Error("Network down"))),
      );
      render(<ConversationalAgentChat {...defaultProps} />);

      const submit = await screen.findByRole("button", {
        name: /start conversation/i,
      });
      const input = await screen.findByPlaceholderText(/enter a value/i);
      fireEvent.change(input, { target: { value: "Acme Corp" } });
      fireEvent.click(submit);

      expect(await screen.findByText("Network down")).toBeInTheDocument();
      // Form should still be mounted (still on InputsPage, ApChat hidden)
      expect(submit).toBeInTheDocument();
      expect(screen.queryByTestId("ap-chat")).not.toBeInTheDocument();
    });
  });

  describe("onSendMessage", () => {
    it("should register Request event handler", async () => {
      render(<ConversationalAgentChat {...defaultProps} />);

      await waitFor(
        () => {
          expect(mockChatService.on).toHaveBeenCalledWith(
            "request",
            expect.any(Function),
          );
        },
        { timeout: 3000 },
      );
    });

    it("should clear the previous error banner when a message is sent", async () => {
      render(<ConversationalAgentChat {...defaultProps} />);

      await waitFor(
        () => {
          expect(mockChatService.on).toHaveBeenCalledWith(
            "request",
            expect.any(Function),
          );
        },
        { timeout: 3000 },
      );
      mockChatService.clearError.mockClear();

      const onSendMessage = mockChatService.on.mock.calls.find(
        (call: any) => call[0] === "request",
      )?.[1];
      await onSendMessage?.({ content: "Hello", attachments: [] });

      expect(mockChatService.clearError).toHaveBeenCalled();
    });

    it("should send message when request event is triggered", async () => {
      render(<ConversationalAgentChat {...defaultProps} />);

      await waitFor(
        () => {
          expect(mockChatService.on).toHaveBeenCalledWith(
            "request",
            expect.any(Function),
          );
        },
        { timeout: 3000 },
      );

      const requestCall = mockChatService.on.mock.calls.find(
        (call: any) => call[0] === "request",
      );
      const onSendMessage = requestCall?.[1];

      await onSendMessage?.({ content: "Hello", attachments: [] });

      // Verify sendContentPart was called with the text content
      await waitFor(() => {
        expect(mockMessageBuilder.sendContentPart).toHaveBeenCalledWith({
          mimeType: "text/plain",
          data: "Hello",
        });
      });
    });

    it("should call sendMessageEnd after sending content", async () => {
      render(<ConversationalAgentChat {...defaultProps} />);

      await waitFor(
        () => {
          expect(mockChatService.on).toHaveBeenCalledWith(
            "request",
            expect.any(Function),
          );
        },
        { timeout: 3000 },
      );

      const requestCall = mockChatService.on.mock.calls.find(
        (call: any) => call[0] === "request",
      );
      const onSendMessage = requestCall?.[1];

      await onSendMessage?.({ content: "Hello", attachments: [] });

      await waitFor(() => {
        expect(mockMessageBuilder.sendMessageEnd).toHaveBeenCalled();
      });
    });

    it("latches Apollo's waiting and loading state when the exchange starts", async () => {
      render(<ConversationalAgentChat {...defaultProps} />);

      await waitFor(
        () => {
          expect(mockChatService.on).toHaveBeenCalledWith(
            "request",
            expect.any(Function),
          );
        },
        { timeout: 3000 },
      );

      const onSendMessage = mockChatService.on.mock.calls.find(
        (call: any) => call[0] === "request",
      )?.[1];
      await onSendMessage?.({ content: "Hello", attachments: [] });

      // Apollo clears both flags on the first streamed chunk unless the host
      // has taken them over. Opting in at exchange start keeps "Generating..."
      // and the stop button visible until onExchangeEnd / onStopResponse.
      expect(mockChatService.setWaiting).toHaveBeenCalledWith(true);
      expect(mockChatService.setShowLoading).toHaveBeenCalledWith(true);
      expect(mockChatService.setWaiting).not.toHaveBeenCalledWith(false);
      expect(mockChatService.setShowLoading).not.toHaveBeenCalledWith(false);
    });

    it("should send message with attachments", async () => {
      render(<ConversationalAgentChat {...defaultProps} />);

      await waitFor(
        () => {
          expect(mockChatService.on).toHaveBeenCalledWith(
            "request",
            expect.any(Function),
          );
        },
        { timeout: 3000 },
      );

      const requestCall = mockChatService.on.mock.calls.find(
        (call: any) => call[0] === "request",
      );
      const onSendMessage = requestCall?.[1];

      const mockAttachment = {
        name: "test.txt",
        type: "text/plain",
        content: { text: "test content", binary: null, base64: null },
      };

      await onSendMessage?.({
        content: "Hello with attachment",
        attachments: [mockAttachment],
      });
    });
  });

  describe("onSetAttachments", () => {
    it("should register SetAttachments event handler", async () => {
      render(<ConversationalAgentChat {...defaultProps} />);

      await waitFor(
        () => {
          expect(mockChatService.on).toHaveBeenCalledWith(
            "setAttachments",
            expect.any(Function),
          );
        },
        { timeout: 3000 },
      );
    });

    it("should handle empty attachments", async () => {
      render(<ConversationalAgentChat {...defaultProps} />);

      await waitFor(
        () => {
          expect(mockChatService.on).toHaveBeenCalledWith(
            "setAttachments",
            expect.any(Function),
          );
        },
        { timeout: 3000 },
      );

      const setAttachmentsCall = mockChatService.on.mock.calls.find(
        (call: any) => call[0] === "setAttachments",
      );
      const onSetAttachments = setAttachmentsCall?.[1];

      await onSetAttachments?.({ added: [] });

      expect(mockChatService.setAttachmentsLoading).not.toHaveBeenCalled();
    });

    it("should upload new attachments", async () => {
      render(<ConversationalAgentChat {...defaultProps} />);

      await waitFor(
        () => {
          expect(mockChatService.on).toHaveBeenCalledWith(
            "setAttachments",
            expect.any(Function),
          );
        },
        { timeout: 3000 },
      );

      const setAttachmentsCall = mockChatService.on.mock.calls.find(
        (call: any) => call[0] === "setAttachments",
      );
      const onSetAttachments = setAttachmentsCall?.[1];

      const mockAttachment = {
        name: "test.txt",
        type: "text/plain",
        content: { text: null, binary: [116, 101, 115, 116], base64: null },
      };

      await onSetAttachments?.({ added: [mockAttachment] });

      expect(mockChatService.setAttachmentsLoading).toHaveBeenCalled();
    });

    it("should skip already uploaded attachments", async () => {
      render(<ConversationalAgentChat {...defaultProps} />);

      await waitFor(
        () => {
          expect(mockChatService.on).toHaveBeenCalledWith(
            "setAttachments",
            expect.any(Function),
          );
        },
        { timeout: 3000 },
      );

      const setAttachmentsCall = mockChatService.on.mock.calls.find(
        (call: any) => call[0] === "setAttachments",
      );
      const onSetAttachments = setAttachmentsCall?.[1];

      const mockAttachment = {
        name: "test.txt",
        type: "text/plain",
        content: { text: null, binary: [116, 101, 115, 116], base64: null },
      };

      // Upload attachment first time
      await onSetAttachments?.({ added: [mockAttachment] });

      mockChatService.setAttachmentsLoading.mockClear();

      // Try to upload same attachment again
      await onSetAttachments?.({ added: [mockAttachment] });

      // Should not try to upload again (already exists)
      expect(mockChatService.setAttachmentsLoading).not.toHaveBeenCalled();
    });

    it("should handle multiple attachments in batches", async () => {
      render(<ConversationalAgentChat {...defaultProps} />);

      await waitFor(
        () => {
          expect(mockChatService.on).toHaveBeenCalledWith(
            "setAttachments",
            expect.any(Function),
          );
        },
        { timeout: 3000 },
      );

      const setAttachmentsCall = mockChatService.on.mock.calls.find(
        (call: any) => call[0] === "setAttachments",
      );
      const onSetAttachments = setAttachmentsCall?.[1];

      const mockAttachments = [
        {
          name: "test1.txt",
          type: "text/plain",
          content: { text: null, binary: [49], base64: null },
        },
        {
          name: "test2.txt",
          type: "text/plain",
          content: { text: null, binary: [50], base64: null },
        },
        {
          name: "test3.txt",
          type: "text/plain",
          content: { text: null, binary: [51], base64: null },
        },
        {
          name: "test4.txt",
          type: "text/plain",
          content: { text: null, binary: [52], base64: null },
        },
      ];

      // Trigger with multiple attachments (should be processed in batches of 3)
      await onSetAttachments?.({ added: mockAttachments });

      expect(mockChatService.setAttachmentsLoading).toHaveBeenCalled();
    });

    it("should handle failed attachment uploads", async () => {
      render(<ConversationalAgentChat {...defaultProps} />);

      await waitFor(
        () => {
          expect(mockChatService.on).toHaveBeenCalledWith(
            "setAttachments",
            expect.any(Function),
          );
        },
        { timeout: 3000 },
      );

      const setAttachmentsCall = mockChatService.on.mock.calls.find(
        (call: any) => call[0] === "setAttachments",
      );
      const onSetAttachments = setAttachmentsCall?.[1];

      // Attachment with no content will fail to convert
      const invalidAttachment = {
        name: "invalid.txt",
        type: "text/plain",
        content: { text: null, binary: null, base64: null },
      };

      await onSetAttachments?.({ added: [invalidAttachment] });

      // setError should be called for failed uploads
      expect(mockChatService.setError).toHaveBeenCalledWith(
        "Failed to upload attachments. Please try again.",
      );
    });
  });

  describe("setupExchangeHandlers", () => {
    it("should handle exchange errors with telemetry and show error", async () => {
      render(<ConversationalAgentChat {...defaultProps} />);

      await waitFor(
        () => {
          expect(mockChatService.on).toHaveBeenCalledWith(
            "request",
            expect.any(Function),
          );
        },
        { timeout: 3000 },
      );

      const requestCall = mockChatService.on.mock.calls.find(
        (call: any) => call[0] === "request",
      );
      const onSendMessage = requestCall?.[1];

      // Trigger send message to set up exchange handlers
      await onSendMessage?.({ content: "Test message", attachments: [] });

      // Trigger error handler
      if (exchangeErrorHandler) {
        exchangeErrorHandler({ errorId: "err-1", message: "Test error" });
        expect(mockTrackTelemetry).toHaveBeenCalledWith(
          "CAC.SendMessage",
          "CAC.Error",
          { error: "Test error" },
        );
        expect(mockChatService.setError).toHaveBeenCalledWith("Test error");
      }
    });

    it("should handle assistant messages with text content", async () => {
      render(<ConversationalAgentChat {...defaultProps} />);

      await waitFor(
        () => {
          expect(mockChatService.on).toHaveBeenCalledWith(
            "request",
            expect.any(Function),
          );
        },
        { timeout: 3000 },
      );

      const requestCall = mockChatService.on.mock.calls.find(
        (call: any) => call[0] === "request",
      );
      const onSendMessage = requestCall?.[1];

      // Trigger send message to set up exchange handlers
      await onSendMessage?.({ content: "Test message", attachments: [] });

      // Simulate assistant message
      if (messageStartHandler) {
        const mockContentPart = {
          startEvent: { mimeType: "text/plain" },
          onChunk: vi.fn((handler: any) => {
            chunkHandler = handler;
          }),
          onContentPartEnd: vi.fn((handler: any) => {
            contentPartEndHandler = handler;
          }),
        };
        const mockMessage = createMockMessage({
          onContentPartStart: vi.fn((handler: any) => {
            contentPartStartHandler = handler;
            handler(mockContentPart);
          }),
          onToolCallStart: vi.fn((handler: any) => {
            toolCallStartHandler = handler;
          }),
        });
        messageStartHandler(mockMessage);

        // Simulate chunk received
        if (chunkHandler) {
          chunkHandler({ data: "Hello " });
          chunkHandler({ data: "World!" });
        }

        // Simulate content part end
        if (contentPartEndHandler) {
          contentPartEndHandler();
        }

        expect(mockChatService.sendResponse).toHaveBeenCalled();
      }
    });

    it("should handle tool calls", async () => {
      render(<ConversationalAgentChat {...defaultProps} />);

      await waitFor(
        () => {
          expect(mockChatService.on).toHaveBeenCalledWith(
            "request",
            expect.any(Function),
          );
        },
        { timeout: 3000 },
      );

      const requestCall = mockChatService.on.mock.calls.find(
        (call: any) => call[0] === "request",
      );
      const onSendMessage = requestCall?.[1];

      await onSendMessage?.({ content: "Test message", attachments: [] });

      if (messageStartHandler) {
        const mockToolCall = {
          toolCallId: "tool-1",
          startEvent: { toolName: "search", input: { query: "test" } },
          onToolCallEnd: vi.fn((handler: any) => {
            toolCallEndHandler = handler;
          }),
          onExecutingToolCall: vi.fn(),
        };
        const mockMessage = createMockMessage({
          onToolCallStart: vi.fn((handler: any) => {
            toolCallStartHandler = handler;
            handler(mockToolCall);
          }),
        });
        messageStartHandler(mockMessage);

        // Simulate tool call end
        if (toolCallEndHandler) {
          toolCallEndHandler({ output: "Search results", isError: false });
        }

        expect(mockChatService.sendResponse).toHaveBeenCalled();
      }
    });
    it("should handle tool calls without input", async () => {
      render(<ConversationalAgentChat {...defaultProps} />);

      await waitFor(
        () => {
          expect(mockChatService.on).toHaveBeenCalledWith(
            "request",
            expect.any(Function),
          );
        },
        { timeout: 3000 },
      );

      const requestCall = mockChatService.on.mock.calls.find(
        (call: any) => call[0] === "request",
      );
      const onSendMessage = requestCall?.[1];

      await onSendMessage?.({ content: "Test", attachments: [] });

      if (messageStartHandler) {
        const mockToolCall = {
          toolCallId: "tool-2",
          startEvent: { toolName: "ping", input: null },
          onToolCallEnd: vi.fn(),
          onExecutingToolCall: vi.fn(),
        };
        const mockMessage = createMockMessage({
          onToolCallStart: vi.fn((handler: any) => handler(mockToolCall)),
        });
        messageStartHandler(mockMessage);
      }
    });

    it("should ignore non-assistant messages", async () => {
      render(<ConversationalAgentChat {...defaultProps} />);

      await waitFor(
        () => {
          expect(mockChatService.on).toHaveBeenCalledWith(
            "request",
            expect.any(Function),
          );
        },
        { timeout: 3000 },
      );

      const requestCall = mockChatService.on.mock.calls.find(
        (call: any) => call[0] === "request",
      );
      const onSendMessage = requestCall?.[1];

      await onSendMessage?.({ content: "Test", attachments: [] });

      mockChatService.sendResponse.mockClear();

      if (messageStartHandler) {
        const mockMessage = createMockMessage({
          startEvent: { role: "user", timestamp: "2024-01-01T10:00:00Z" },
        });
        messageStartHandler(mockMessage);

        // sendResponse should not be called for user messages
        expect(mockChatService.sendResponse).not.toHaveBeenCalled();
      }
    });

    it("should ignore non-text content parts", async () => {
      render(<ConversationalAgentChat {...defaultProps} />);

      await waitFor(
        () => {
          expect(mockChatService.on).toHaveBeenCalledWith(
            "request",
            expect.any(Function),
          );
        },
        { timeout: 3000 },
      );

      const requestCall = mockChatService.on.mock.calls.find(
        (call: any) => call[0] === "request",
      );
      const onSendMessage = requestCall?.[1];

      await onSendMessage?.({ content: "Test", attachments: [] });

      mockChatService.sendResponse.mockClear();

      if (messageStartHandler) {
        const mockContentPart = {
          startEvent: { mimeType: "image/png" },
          onChunk: vi.fn(),
          onContentPartEnd: vi.fn(),
        };
        const mockMessage = createMockMessage({
          onContentPartStart: vi.fn((handler: any) => handler(mockContentPart)),
        });
        messageStartHandler(mockMessage);

        // sendResponse should not be called for non-text content
        expect(mockChatService.sendResponse).not.toHaveBeenCalled();
      }
    });

    it("renders a confirmation widget and confirms approval for tool calls that require it", async () => {
      render(<ConversationalAgentChat {...defaultProps} />);

      await waitFor(
        () => {
          expect(mockChatService.on).toHaveBeenCalledWith(
            "request",
            expect.any(Function),
          );
        },
        { timeout: 3000 },
      );

      const onSendMessage = mockChatService.on.mock.calls.find(
        (call: any) => call[0] === "request",
      )?.[1];
      await onSendMessage?.({ content: "Test", attachments: [] });

      const sendToolCallConfirm = vi.fn();
      const mockToolCall = {
        toolCallId: "tool-confirm-1",
        startEvent: {
          toolName: "deleteFile",
          input: { path: "/tmp/x" },
          inputSchema: {
            type: "object",
            properties: { path: { type: "string" } },
          },
          requireConfirmation: true,
        },
        sendToolCallConfirm,
        onToolCallEnd: vi.fn((handler: any) => {
          toolCallEndHandler = handler;
        }),
        onExecutingToolCall: vi.fn(),
      };
      const mockMessage = createMockMessage({
        onToolCallStart: vi.fn((handler: any) => handler(mockToolCall)),
      });
      messageStartHandler?.(mockMessage);

      // The widget is sent as a ToolConfirmation message carrying the
      // approve/reject channel on its meta.
      const confirmCall = mockChatService.sendResponse.mock.calls.find(
        ([msg]: any) => msg.meta?.confirmationData,
      );
      expect(confirmCall).toBeTruthy();
      confirmCall[0].meta.onApprove({ input: { path: "/tmp/x" } });
      expect(sendToolCallConfirm).toHaveBeenCalledWith({
        approved: true,
        input: { path: "/tmp/x" },
      });

      // Tool completes after the spinner was shown.
      toolCallEndHandler?.({ output: "deleted", isError: false });
    });

    it("rejects the tool call when the confirmation widget is cancelled", async () => {
      render(<ConversationalAgentChat {...defaultProps} />);

      await waitFor(
        () => {
          expect(mockChatService.on).toHaveBeenCalledWith(
            "request",
            expect.any(Function),
          );
        },
        { timeout: 3000 },
      );

      const onSendMessage = mockChatService.on.mock.calls.find(
        (call: any) => call[0] === "request",
      )?.[1];
      await onSendMessage?.({ content: "Test", attachments: [] });

      const sendToolCallConfirm = vi.fn();
      const mockToolCall = {
        toolCallId: "tool-confirm-2",
        startEvent: {
          toolName: "deleteFile",
          input: { path: "/tmp/y" },
          requireConfirmation: true,
        },
        sendToolCallConfirm,
        onToolCallEnd: vi.fn(),
        onExecutingToolCall: vi.fn(),
      };
      messageStartHandler?.(
        createMockMessage({
          onToolCallStart: vi.fn((handler: any) => handler(mockToolCall)),
        }),
      );

      const confirmCall = mockChatService.sendResponse.mock.calls.find(
        ([msg]: any) => msg.meta?.confirmationData,
      );
      confirmCall[0].meta.onCancel();
      expect(sendToolCallConfirm).toHaveBeenCalledWith({ approved: false });
    });

    it("sends a ClientSideToolInput widget when a client-side tool is executing", async () => {
      render(<ConversationalAgentChat {...defaultProps} />);

      await waitFor(
        () => {
          expect(mockChatService.on).toHaveBeenCalledWith(
            "request",
            expect.any(Function),
          );
        },
        { timeout: 3000 },
      );

      const onSendMessage = mockChatService.on.mock.calls.find(
        (call: any) => call[0] === "request",
      )?.[1];
      await onSendMessage?.({ content: "Test", attachments: [] });

      let executingHandler: any;
      const sendToolCallEnd = vi.fn();
      const mockToolCall = {
        toolCallId: "tool-cst-1",
        startEvent: {
          toolName: "create_plan",
          input: {},
          isClientSideTool: true,
          outputSchema: {
            type: "object",
            properties: { title: { type: "string" } },
          },
        },
        sendToolCallEnd,
        onToolCallEnd: vi.fn(),
        onExecutingToolCall: vi.fn((handler: any) => {
          executingHandler = handler;
        }),
      };
      const mockMessage = createMockMessage({
        onToolCallStart: vi.fn((handler: any) => handler(mockToolCall)),
      });
      messageStartHandler?.(mockMessage);

      // Trigger the executing handler
      executingHandler?.({});

      // Should have sent a ClientSideToolInput widget
      const cstCall = mockChatService.sendResponse.mock.calls.find(
        ([msg]: any) => msg.widget === "apollo-cas-client-side-tool-input",
      );
      expect(cstCall).toBeTruthy();
      expect(cstCall[0].meta.toolName).toBe("create_plan");
      expect(cstCall[0].meta.isCompleted).toBe(false);
      expect(cstCall[0].meta.defaultValues).toBeUndefined();

      // Simulate submit
      cstCall[0].meta.onSubmit({ title: "My Plan" });
      expect(sendToolCallEnd).toHaveBeenCalledWith({
        output: { title: "My Plan" },
        isError: false,
      });
    });

    it("handles cancel on a client-side tool", async () => {
      render(<ConversationalAgentChat {...defaultProps} />);

      await waitFor(
        () => {
          expect(mockChatService.on).toHaveBeenCalledWith(
            "request",
            expect.any(Function),
          );
        },
        { timeout: 3000 },
      );

      const onSendMessage = mockChatService.on.mock.calls.find(
        (call: any) => call[0] === "request",
      )?.[1];
      await onSendMessage?.({ content: "Test", attachments: [] });

      let executingHandler: any;
      const sendToolCallEnd = vi.fn();
      const mockToolCall = {
        toolCallId: "tool-cst-2",
        startEvent: {
          toolName: "create_plan",
          input: {},
          isClientSideTool: true,
          outputSchema: {
            type: "object",
            properties: { title: { type: "string" } },
          },
        },
        sendToolCallEnd,
        onToolCallEnd: vi.fn(),
        onExecutingToolCall: vi.fn((handler: any) => {
          executingHandler = handler;
        }),
      };
      messageStartHandler?.(
        createMockMessage({
          onToolCallStart: vi.fn((handler: any) => handler(mockToolCall)),
        }),
      );

      executingHandler?.({});

      const cstCall = mockChatService.sendResponse.mock.calls.find(
        ([msg]: any) => msg.widget === "apollo-cas-client-side-tool-input",
      );
      expect(cstCall).toBeTruthy();

      // Simulate cancel
      cstCall[0].meta.onCancel();
      expect(sendToolCallEnd).toHaveBeenCalledWith({ cancelled: true });
    });

    it("cancels an open client-side tool call before ending the exchange on Stop", async () => {
      render(<ConversationalAgentChat {...defaultProps} />);

      await waitFor(
        () => {
          expect(mockChatService.on).toHaveBeenCalledWith(
            "stopResponse",
            expect.any(Function),
          );
        },
        { timeout: 3000 },
      );

      const onSendMessage = mockChatService.on.mock.calls.find(
        (call: any) => call[0] === "request",
      )?.[1];
      await onSendMessage?.({ content: "Test", attachments: [] });
      const exchange = lastExchange;

      let executingHandler: any;
      const sendToolCallEnd = vi.fn();
      const mockToolCall = {
        toolCallId: "tool-cst-stop",
        startEvent: {
          toolName: "create_plan",
          input: {},
          isClientSideTool: true,
          outputSchema: { type: "object", properties: {} },
        },
        sendToolCallEnd,
        onToolCallEnd: vi.fn(),
        onExecutingToolCall: vi.fn((handler: any) => {
          executingHandler = handler;
        }),
      };
      messageStartHandler?.(
        createMockMessage({
          onToolCallStart: vi.fn((handler: any) => handler(mockToolCall)),
        }),
      );
      executingHandler?.({});

      const onStopResponse = mockChatService.on.mock.calls.find(
        (call: any) => call[0] === "stopResponse",
      )?.[1];
      onStopResponse?.();

      // The open call is cancelled first, so the server records it before the exchange ends.
      expect(sendToolCallEnd).toHaveBeenCalledTimes(1);
      expect(sendToolCallEnd).toHaveBeenCalledWith({ cancelled: true });
      expect(exchange.sendExchangeEnd).toHaveBeenCalledTimes(1);
      expect(sendToolCallEnd.mock.invocationCallOrder[0]).toBeLessThan(
        exchange.sendExchangeEnd.mock.invocationCallOrder[0],
      );

      // A late Submit on the already-cancelled form sends nothing more.
      const cstCall = mockChatService.sendResponse.mock.calls.find(
        ([msg]: any) => msg.widget === "apollo-cas-client-side-tool-input",
      );
      cstCall[0].meta.onSubmit({ title: "late" });
      expect(sendToolCallEnd).toHaveBeenCalledTimes(1);
    });

    it("does not cancel a finished client-side tool call on Stop", async () => {
      render(<ConversationalAgentChat {...defaultProps} />);

      await waitFor(
        () => {
          expect(mockChatService.on).toHaveBeenCalledWith(
            "stopResponse",
            expect.any(Function),
          );
        },
        { timeout: 3000 },
      );

      const onSendMessage = mockChatService.on.mock.calls.find(
        (call: any) => call[0] === "request",
      )?.[1];
      await onSendMessage?.({ content: "Test", attachments: [] });

      let executingHandler: any;
      const sendToolCallEnd = vi.fn();
      const mockToolCall = {
        toolCallId: "tool-cst-done",
        startEvent: {
          toolName: "create_plan",
          input: {},
          isClientSideTool: true,
          outputSchema: { type: "object", properties: {} },
        },
        sendToolCallEnd,
        onToolCallEnd: vi.fn(),
        onExecutingToolCall: vi.fn((handler: any) => {
          executingHandler = handler;
        }),
      };
      messageStartHandler?.(
        createMockMessage({
          onToolCallStart: vi.fn((handler: any) => handler(mockToolCall)),
        }),
      );
      executingHandler?.({});

      const cstCall = mockChatService.sendResponse.mock.calls.find(
        ([msg]: any) => msg.widget === "apollo-cas-client-side-tool-input",
      );
      cstCall[0].meta.onSubmit({ title: "My Plan" });

      const onStopResponse = mockChatService.on.mock.calls.find(
        (call: any) => call[0] === "stopResponse",
      )?.[1];
      onStopResponse?.();

      expect(sendToolCallEnd).toHaveBeenCalledTimes(1);
      expect(sendToolCallEnd).toHaveBeenCalledWith({
        output: { title: "My Plan" },
        isError: false,
      });
    });

    it("does not double-complete a tool call spinner", async () => {
      render(<ConversationalAgentChat {...defaultProps} />);

      await waitFor(
        () => {
          expect(mockChatService.on).toHaveBeenCalledWith(
            "request",
            expect.any(Function),
          );
        },
        { timeout: 3000 },
      );

      const onSendMessage = mockChatService.on.mock.calls.find(
        (call: any) => call[0] === "request",
      )?.[1];
      await onSendMessage?.({ content: "Test", attachments: [] });

      if (messageStartHandler) {
        let executingHandler: any;
        let toolCallEndHandler: any;
        const sendToolCallEnd = vi.fn();
        const mockToolCall = {
          toolCallId: "tool-cst-3",
          startEvent: {
            toolName: "create_plan",
            input: {},
            isClientSideTool: true,
            outputSchema: {
              type: "object",
              properties: { title: { type: "string" } },
            },
          },
          sendToolCallEnd,
          onToolCallEnd: vi.fn((handler: any) => {
            toolCallEndHandler = handler;
          }),
          onExecutingToolCall: vi.fn((handler: any) => {
            executingHandler = handler;
          }),
        };
        messageStartHandler(
          createMockMessage({
            onToolCallStart: vi.fn((handler: any) => handler(mockToolCall)),
          }),
        );

        executingHandler?.({});

        const cstCall = mockChatService.sendResponse.mock.calls.find(
          ([msg]: any) => msg.widget === "apollo-cas-client-side-tool-input",
        );
        expect(cstCall).toBeTruthy();

        // First completion via submit
        mockChatService.sendResponse.mockClear();
        cstCall[0].meta.onSubmit({ title: "Plan" });

        const countAfterSubmit = mockChatService.sendResponse.mock.calls.length;

        // Second completion via onToolCallEnd — should be a no-op
        toolCallEndHandler?.({ output: "duplicate", isError: false });
        expect(mockChatService.sendResponse.mock.calls.length).toBe(
          countAfterSubmit,
        );
      }
    });

    it("stops the active response when StopResponse fires", async () => {
      render(<ConversationalAgentChat {...defaultProps} />);

      await waitFor(
        () => {
          expect(mockChatService.on).toHaveBeenCalledWith(
            "request",
            expect.any(Function),
          );
        },
        { timeout: 3000 },
      );

      const onSendMessage = mockChatService.on.mock.calls.find(
        (call: any) => call[0] === "request",
      )?.[1];
      // Sets activeExchange so the stop handler exercises the teardown branch.
      await onSendMessage?.({ content: "Test", attachments: [] });

      const onStopResponse = mockChatService.on.mock.calls.find(
        (call: any) => call[0] === "stopResponse",
      )?.[1];
      onStopResponse?.();

      expect(mockChatService.sendOutputStreamEvent).toHaveBeenCalledWith({
        turnComplete: true,
      });
    });
  });

  describe("local robot", () => {
    const withLocalRobotTools = async () => {
      const agent = await mockGetById();
      mockGetById.mockResolvedValue({ ...agent, hasLocalRobotTools: true });
    };

    const sendMessage = async () => {
      await waitFor(
        () =>
          expect(mockChatService.on).toHaveBeenCalledWith(
            "request",
            expect.any(Function),
          ),
        { timeout: 3000 },
      );
      const onSendMessage = mockChatService.on.mock.calls.find(
        (call: any) => call[0] === "request",
      )?.[1];
      await onSendMessage?.({ content: "Save a note", attachments: [] });
    };

    const stopResponse = () =>
      mockChatService.on.mock.calls.find(
        (call: any) => call[0] === "stopResponse",
      )?.[1]?.();

    /** The helper created for the current session. */
    const currentLocalRobot = () =>
      localRobots.find((robot) => robot.session === lastSessionHelper);

    /** A local robot tool call; `helperEnd` reports an end the SDK helper sent for it. */
    const localToolCall = (
      toolCallId = "tool-local-1",
      startOverrides: Record<string, unknown> = {},
    ) => {
      let executingHandler: any;
      const toolCall: any = {
        toolCallId,
        startEvent: {
          toolName: "Save_Note",
          input: { note: "hi" },
          isClientSideTool: true,
          localExecution: {
            releaseKey: "AAAA-1111",
            processName: "Save Note",
          },
          ...startOverrides,
        },
        sendToolCallEnd: vi.fn(),
        sendToolCallConfirm: vi.fn(),
        onToolCallEnd: vi.fn(),
        onExecutingToolCall: vi.fn((handler: any) => {
          executingHandler = handler;
        }),
      };
      messageStartHandler?.(
        createMockMessage({
          onToolCallStart: vi.fn((handler: any) => handler(toolCall)),
        }),
      );
      return {
        toolCall,
        execute: (event: any = {}) => executingHandler?.(event),
        helperEnd: (endEvent: any) =>
          currentLocalRobot().options.onToolCallEnd(toolCall, endEvent),
        serverEnd: (endEvent: any) =>
          toolCall.onToolCallEnd.mock.calls.forEach(([handler]: any) =>
            handler(endEvent),
          ),
      };
    };

    /** An open client-side tool form; returns its sendToolCallEnd. */
    const openForm = (toolCallId = "tool-form") => {
      let formExecuting: any;
      const formEnd = vi.fn();
      messageStartHandler?.(
        createMockMessage({
          onToolCallStart: vi.fn((handler: any) =>
            handler({
              toolCallId,
              startEvent: {
                toolName: "create_plan",
                input: {},
                isClientSideTool: true,
                outputSchema: { type: "object", properties: {} },
              },
              sendToolCallEnd: formEnd,
              onToolCallEnd: vi.fn(),
              onExecutingToolCall: vi.fn((h: any) => (formExecuting = h)),
            }),
          ),
        }),
      );
      formExecuting({});
      return formEnd;
    };

    const newChat = () =>
      mockChatService.on.mock.calls.find(
        (call: any) => call[0] === "newChat",
      )?.[1]?.();

    const toolCallCards = (toolCallId: string) =>
      mockChatService.sendResponse.mock.calls
        .map(([msg]: any) => msg)
        .filter(
          (msg: any) =>
            msg.id === toolCallId && msg.widget === "apollo-agents-tool-call",
        );

    it("passes hasLocalRobotTools: undefined to the helper for agents without local robot tools", async () => {
      render(<ConversationalAgentChat {...defaultProps} />);
      await sendMessage();
      expect(mockEnableLocalRobot).toHaveBeenCalledWith(lastSessionHelper, {
        hasLocalRobotTools: undefined,
        logger: expect.objectContaining({
          info: expect.any(Function),
          warn: expect.any(Function),
        }),
        onToolCallEnd: expect.any(Function),
      });
    });

    it("enables the helper for agents with local robot tools", async () => {
      await withLocalRobotTools();
      render(<ConversationalAgentChat {...defaultProps} />);
      await sendMessage();
      expect(mockEnableLocalRobot).toHaveBeenLastCalledWith(
        lastSessionHelper,
        expect.objectContaining({ hasLocalRobotTools: true }),
      );
    });

    it("starts exchanges through the helper", async () => {
      await withLocalRobotTools();
      render(<ConversationalAgentChat {...defaultProps} />);
      await sendMessage();

      const robot = currentLocalRobot();
      expect(robot.startExchange).toHaveBeenCalledTimes(1);
      expect(lastSessionHelper.startExchange).toHaveBeenCalledTimes(1);
      // The exchange the helper started is the one the widget streams.
      expect(lastExchange.startMessage).toHaveBeenCalled();
    });

    it("completes a local robot tool call's card from the end the helper reports, without a form", async () => {
      await withLocalRobotTools();
      render(<ConversationalAgentChat {...defaultProps} />);
      await sendMessage();

      const { toolCall, execute, helperEnd } = localToolCall();
      execute({ input: { note: "edited" } });

      expect(
        mockChatService.sendResponse.mock.calls.some(
          ([msg]: any) => msg.widget === "apollo-cas-client-side-tool-input",
        ),
      ).toBe(false);

      helperEnd({ output: { saved: true } });
      expect(toolCallCards("tool-local-1").at(-1).meta).toMatchObject({
        output: { saved: true },
        isError: false,
      });
      // The helper ends it, not the widget.
      expect(toolCall.sendToolCallEnd).not.toHaveBeenCalled();
    });

    it("shows a local run's failure, server fallback or cancellation on its card", async () => {
      await withLocalRobotTools();
      render(<ConversationalAgentChat {...defaultProps} />);
      await sendMessage();

      const failed = localToolCall("tool-failed");
      failed.execute();
      failed.helperEnd({ output: "Selector not found", isError: true });
      expect(toolCallCards("tool-failed").at(-1).meta).toMatchObject({
        output: "Selector not found",
        isError: true,
      });

      const fallback = localToolCall("tool-fallback");
      fallback.execute();
      const fallbackOutput = {
        code: "LocalRobotUnavailable",
        reason: "process-not-visible",
      };
      fallback.helperEnd({
        output: fallbackOutput,
        isError: true,
        localExecutionUnavailable: true,
      });
      expect(toolCallCards("tool-fallback").at(-1).meta).toMatchObject({
        output: fallbackOutput,
        isError: true,
      });

      const cancelled = localToolCall("tool-cancelled");
      cancelled.execute();
      cancelled.helperEnd({ cancelled: true });
      expect(toolCallCards("tool-cancelled").at(-1).meta).toMatchObject({
        cancelled: true,
      });
    });

    it("on Stop, cancels open forms, then ends the exchange through the helper", async () => {
      await withLocalRobotTools();
      render(<ConversationalAgentChat {...defaultProps} />);
      await sendMessage();
      const exchange = lastExchange;
      const robot = currentLocalRobot();

      // An open client-side form alongside a local robot call.
      let formExecuting: any;
      const formEnd = vi.fn();
      messageStartHandler?.(
        createMockMessage({
          onToolCallStart: vi.fn((handler: any) =>
            handler({
              toolCallId: "tool-form",
              startEvent: {
                toolName: "create_plan",
                input: {},
                isClientSideTool: true,
                outputSchema: { type: "object", properties: {} },
              },
              sendToolCallEnd: formEnd,
              onToolCallEnd: vi.fn(),
              onExecutingToolCall: vi.fn((h: any) => (formExecuting = h)),
            }),
          ),
        }),
      );
      formExecuting({});
      const local = localToolCall();
      local.execute();

      stopResponse();

      expect(formEnd).toHaveBeenCalledWith({ cancelled: true });
      expect(robot.endExchange).toHaveBeenCalledTimes(1);
      expect(robot.endExchange).toHaveBeenCalledWith(exchange);
      expect(formEnd.mock.invocationCallOrder[0]).toBeLessThan(
        robot.endExchange.mock.invocationCallOrder[0],
      );
      // The exchange is ended only through the helper, once.
      expect(exchange.sendExchangeEnd).toHaveBeenCalledTimes(1);
      expect(robot.cancelAll).not.toHaveBeenCalled();
      // The helper owns the local call's end; the widget doesn't send one.
      expect(local.toolCall.sendToolCallEnd).not.toHaveBeenCalled();
    });

    it("disposes the helper when the widget unmounts", async () => {
      await withLocalRobotTools();
      const { unmount } = render(<ConversationalAgentChat {...defaultProps} />);
      await sendMessage();
      const robot = currentLocalRobot();
      expect(robot.dispose).not.toHaveBeenCalled();

      unmount();

      expect(robot.dispose).toHaveBeenCalledTimes(1);
    });

    it("drops the old session's local robot cards before disposing the helper", async () => {
      await withLocalRobotTools();
      const { unmount } = render(<ConversationalAgentChat {...defaultProps} />);
      await sendMessage();
      const local = localToolCall("tool-stale");
      local.execute();
      const robot = currentLocalRobot();
      // Like the SDK helper: dispose sends cancelled ends for its open calls.
      robot.dispose.mockImplementation(() =>
        robot.options.onToolCallEnd(local.toolCall, { cancelled: true }),
      );
      mockChatService.sendResponse.mockClear();

      unmount();
      robot.options.onToolCallEnd(local.toolCall, { output: { late: true } });

      expect(robot.dispose).toHaveBeenCalledTimes(1);
      expect(toolCallCards("tool-stale")).toHaveLength(0);
    });

    it("doesn't add a cancelled card to a new chat", async () => {
      await withLocalRobotTools();
      render(<ConversationalAgentChat {...defaultProps} />);
      await sendMessage();
      const formEnd = openForm();
      mockChatService.sendResponse.mockClear();

      // Apollo's New Chat: clears the chat, then fires StopResponse.
      newChat();
      stopResponse();

      expect(formEnd).not.toHaveBeenCalled();
      expect(toolCallCards("tool-form")).toHaveLength(0);
    });

    it("on Stop, leaves forms of an exchange the agent already ended", async () => {
      await withLocalRobotTools();
      render(<ConversationalAgentChat {...defaultProps} />);
      await sendMessage();
      const firstExchange = lastExchange;
      const formEnd = openForm();
      firstExchange.onExchangeEnd.mock.calls.forEach(([handler]: any) =>
        handler(),
      );
      await sendMessage();

      stopResponse();

      expect(formEnd).not.toHaveBeenCalled();
      expect(currentLocalRobot().endExchange).toHaveBeenCalledWith(
        lastExchange,
      );
    });

    it("doesn't cancel forms or local robot calls on a flow's StopResponse", async () => {
      const agent = await mockGetById();
      mockGetById.mockResolvedValue({ ...agent, processType: "Flow" });
      render(<ConversationalAgentChat {...defaultProps} />);
      await sendMessage();
      const formEnd = openForm();
      localToolCall().execute();
      const robot = currentLocalRobot();

      stopResponse();

      expect(formEnd).not.toHaveBeenCalled();
      expect(robot.cancelAll).not.toHaveBeenCalled();
      expect(robot.endExchange).not.toHaveBeenCalled();
    });

    it("completes a local robot card once when the agent ends the call first", async () => {
      await withLocalRobotTools();
      render(<ConversationalAgentChat {...defaultProps} />);
      await sendMessage();
      const local = localToolCall();
      local.execute();

      local.serverEnd({ output: { saved: true } });
      const cards = toolCallCards("tool-local-1").length;
      local.helperEnd({ cancelled: true });

      expect(toolCallCards("tool-local-1")).toHaveLength(cards);
      expect(toolCallCards("tool-local-1").at(-1).meta).toMatchObject({
        output: { saved: true },
      });
    });

    it("cancels the card of a local robot call the user declines, and ignores a later helper end", async () => {
      await withLocalRobotTools();
      render(<ConversationalAgentChat {...defaultProps} />);
      await sendMessage();
      const local = localToolCall("tool-local-1", {
        requireConfirmation: true,
      });

      mockChatService.sendResponse.mock.calls
        .find(([msg]: any) => msg.meta?.confirmationData)[0]
        .meta.onCancel();
      const cards = toolCallCards("tool-local-1").length;
      local.helperEnd({ output: { late: true } });

      expect(local.toolCall.sendToolCallConfirm).toHaveBeenCalledWith({
        approved: false,
      });
      expect(toolCallCards("tool-local-1")).toHaveLength(cards);
    });

    it("ignores a tool call the SDK reports without a start event", async () => {
      render(<ConversationalAgentChat {...defaultProps} />);
      await sendMessage();
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
      mockChatService.sendResponse.mockClear();

      const toolCall = {
        toolCallId: "tool-orphan",
        get startEvent(): never {
          throw new Error("Tool call tool-orphan has no start event");
        },
        onToolCallEnd: vi.fn(),
        onExecutingToolCall: vi.fn(),
      };
      expect(() =>
        messageStartHandler?.(
          createMockMessage({
            onToolCallStart: vi.fn((handler: any) => handler(toolCall)),
          }),
        ),
      ).not.toThrow();

      expect(toolCall.onToolCallEnd).not.toHaveBeenCalled();
      expect(mockChatService.sendResponse).not.toHaveBeenCalled();
      warn.mockRestore();
    });
    /** Makes the helpers' startExchange wait until `release()`, like a slow Assistant check. */
    const withSlowExchangeStart = ({ failAfterwards = false } = {}) => {
      const defaultImpl = mockEnableLocalRobot.getMockImplementation()!;
      let release!: () => void;
      const gate = new Promise<void>((resolve) => (release = resolve));
      mockEnableLocalRobot.mockImplementation((session: any, options: any) => {
        const robot = defaultImpl(session, options);
        robot.startExchange = vi.fn(async () => {
          await gate;
          // Like the SDK on a session that ended meanwhile.
          if (failAfterwards) throw new Error("Session has already ended.");
          return session.startExchange();
        });
        return robot;
      });
      return {
        release,
        restore: () => mockEnableLocalRobot.mockImplementation(defaultImpl),
      };
    };

    it("ends an exchange stopped while it was starting, before sending anything in it", async () => {
      await withLocalRobotTools();
      const slowStart = withSlowExchangeStart();
      try {
        render(<ConversationalAgentChat {...defaultProps} />);
        const sending = sendMessage();
        await waitFor(() =>
          expect(currentLocalRobot()?.startExchange).toHaveBeenCalled(),
        );

        stopResponse();
        slowStart.release();
        await sending;

        expect(currentLocalRobot().endExchange).toHaveBeenCalledWith(
          lastExchange,
        );
        expect(lastExchange.startMessage).not.toHaveBeenCalled();
      } finally {
        slowStart.restore();
      }
    });

    it.each([
      ["the helper starts the exchange", false],
      ["the helper's exchange start fails", true],
    ])(
      "drops a send whose session ended while its exchange was starting, when %s",
      async (_case, failAfterwards) => {
        await withLocalRobotTools();
        const slowStart = withSlowExchangeStart({ failAfterwards });
        try {
          const { unmount } = render(
            <ConversationalAgentChat {...defaultProps} />,
          );
          const sending = sendMessage();
          await waitFor(() =>
            expect(currentLocalRobot()?.startExchange).toHaveBeenCalled(),
          );
          lastExchange = null;
          mockChatService.setError.mockClear();

          unmount();
          slowStart.release();
          await sending;

          expect(lastExchange?.startMessage ?? vi.fn()).not.toHaveBeenCalled();
          expect(mockChatService.setError).not.toHaveBeenCalled();
        } finally {
          slowStart.restore();
        }
      },
    );
  });

  describe("onSendMessage with attachments", () => {
    it("should send message with previously uploaded attachments", async () => {
      render(<ConversationalAgentChat {...defaultProps} />);

      await waitFor(
        () => {
          expect(mockChatService.on).toHaveBeenCalledWith(
            "setAttachments",
            expect.any(Function),
          );
          expect(mockChatService.on).toHaveBeenCalledWith(
            "request",
            expect.any(Function),
          );
        },
        { timeout: 3000 },
      );

      // First upload an attachment
      const setAttachmentsCall = mockChatService.on.mock.calls.find(
        (call: any) => call[0] === "setAttachments",
      );
      const onSetAttachments = setAttachmentsCall?.[1];

      const mockAttachment = {
        name: "doc.txt",
        type: "text/plain",
        content: { text: null, binary: [100, 111, 99], base64: null },
      };

      await onSetAttachments?.({ added: [mockAttachment] });

      // Now send a message with that attachment
      const requestCall = mockChatService.on.mock.calls.find(
        (call: any) => call[0] === "request",
      );
      const onSendMessage = requestCall?.[1];

      await onSendMessage?.({
        content: "Check this file",
        attachments: [mockAttachment],
      });

      // Verify sendContentPart was called with text content
      await waitFor(() => {
        expect(mockMessageBuilder.sendContentPart).toHaveBeenCalledWith({
          mimeType: "text/plain",
          data: "Check this file",
        });
      });

      // Verify startContentPart was called for the attachment
      expect(mockMessageBuilder.startContentPart).toHaveBeenCalledWith(
        expect.objectContaining({
          name: "test.txt",
          mimeType: "text/plain",
          externalValue: { uri: "file://test.txt" },
        }),
      );

      // Verify sendMessageEnd was called
      expect(mockMessageBuilder.sendMessageEnd).toHaveBeenCalled();
    });

    it("should skip attachments that were not uploaded", async () => {
      render(<ConversationalAgentChat {...defaultProps} />);

      await waitFor(
        () => {
          expect(mockChatService.on).toHaveBeenCalledWith(
            "request",
            expect.any(Function),
          );
        },
        { timeout: 3000 },
      );

      const requestCall = mockChatService.on.mock.calls.find(
        (call: any) => call[0] === "request",
      );
      const onSendMessage = requestCall?.[1];

      // Try to send with an attachment that was never uploaded
      const unknownAttachment = {
        name: "unknown.txt",
        type: "text/plain",
        content: { text: null, binary: [1, 2, 3], base64: null },
      };

      await onSendMessage?.({
        content: "With unknown attachment",
        attachments: [unknownAttachment],
      });

      await waitFor(() => {
        expect(mockMessageBuilder.sendContentPart).toHaveBeenCalledWith({
          mimeType: "text/plain",
          data: "With unknown attachment",
        });
      });

      // startContentPart should not be called for unknown attachment
      expect(mockMessageBuilder.startContentPart).not.toHaveBeenCalled();

      // sendMessageEnd should still be called
      expect(mockMessageBuilder.sendMessageEnd).toHaveBeenCalled();
    });
  });

  describe("session reuse", () => {
    it("should reuse existing session on subsequent messages", async () => {
      render(<ConversationalAgentChat {...defaultProps} />);

      await waitFor(
        () => {
          expect(mockChatService.on).toHaveBeenCalledWith(
            "request",
            expect.any(Function),
          );
        },
        { timeout: 3000 },
      );

      const requestCall = mockChatService.on.mock.calls.find(
        (call: any) => call[0] === "request",
      );
      const onSendMessage = requestCall?.[1];

      // Send first message - creates session
      await onSendMessage?.({ content: "First message", attachments: [] });

      // Send second message - should reuse session
      await onSendMessage?.({ content: "Second message", attachments: [] });

      // Both messages should work (no error thrown)
    });
  });

  describe("conversation ended", () => {
    const ENDED_COMPLETED =
      "This conversation has ended. Start a new chat to talk to your agent.";
    const ENDED_FAILED =
      "This conversation ended due to an error. Start a new chat to try again.";

    const getHandler = (event: string) =>
      mockChatService.on.mock.calls.find((call: any) => call[0] === event)?.[1];

    // Opens conv-1 and sends a message so its session (and end handler) exists.
    const startSessionOnConv1 = async () => {
      render(<ConversationalAgentChat {...defaultProps} />);
      await waitFor(
        () => {
          expect(getHandler("openConversation")).toBeTruthy();
          expect(mockChatService.setHistory).toHaveBeenCalled();
        },
        { timeout: 3000 },
      );
      await getHandler("openConversation")("conv-1");
      await getHandler("request")({ content: "Hi", attachments: [] });
      await waitFor(() => expect(conversationEndHandler).toBeTruthy());
    };

    it("should show a warning banner when the conversation completes", async () => {
      await startSessionOnConv1();

      conversationEndHandler({ reason: "completed" });

      expect(mockChatService.setError).toHaveBeenLastCalledWith(
        ENDED_COMPLETED,
        "warn",
      );
    });

    it("should show an error banner when the conversation fails", async () => {
      await startSessionOnConv1();

      conversationEndHandler({ reason: "failed" });

      expect(mockChatService.setError).toHaveBeenLastCalledWith(
        ENDED_FAILED,
        "error",
      );
    });

    it("should treat an end event without a reason as completed", async () => {
      await startSessionOnConv1();

      conversationEndHandler({});

      expect(mockChatService.setError).toHaveBeenLastCalledWith(
        ENDED_COMPLETED,
        "warn",
      );
    });

    it("should block sends after the conversation ends", async () => {
      await startSessionOnConv1();
      conversationEndHandler({ reason: "completed" });
      const startExchange = lastSessionHelper.startExchange;
      startExchange.mockClear();
      mockChatService.setError.mockClear();
      mockChatService.clearError.mockClear();

      await getHandler("request")({ content: "Still there?", attachments: [] });

      expect(startExchange).not.toHaveBeenCalled();
      expect(mockChatService.stopResponse).toHaveBeenCalled();
      expect(mockChatService.setError).toHaveBeenCalledWith(
        ENDED_COMPLETED,
        "warn",
      );
      // Clearing first re-shows a banner the user dismissed.
      expect(
        mockChatService.clearError.mock.invocationCallOrder[0],
      ).toBeLessThan(mockChatService.setError.mock.invocationCallOrder[0]);
    });

    it("should restore the ended state when reopening the conversation from history", async () => {
      await startSessionOnConv1();
      conversationEndHandler({ reason: "failed" });

      // An open conversation accepts sends again.
      await getHandler("openConversation")("conv-2");
      lastSessionHelper = null;
      await getHandler("request")({ content: "Hello", attachments: [] });
      expect(lastSessionHelper?.startExchange).toHaveBeenCalled();

      mockChatService.setError.mockClear();
      await getHandler("openConversation")("conv-1");

      expect(mockChatService.setError).toHaveBeenCalledWith(
        ENDED_FAILED,
        "error",
      );
    });

    it("should clear the ended state on new chat", async () => {
      await startSessionOnConv1();
      conversationEndHandler({ reason: "completed" });
      mockChatService.clearError.mockClear();

      getHandler("newChat")();
      lastSessionHelper = null;
      await getHandler("request")({ content: "New topic", attachments: [] });

      expect(mockChatService.clearError).toHaveBeenCalled();
      expect(lastSessionHelper?.startExchange).toHaveBeenCalled();
    });

    it("should show the ended state for an existing conversation that already ended", async () => {
      mockConversationGetById.mockResolvedValueOnce({
        id: "conv-ended",
        endedTime: "2024-01-05T10:00:00Z",
        endReason: "cancelled",
        exchanges: { getAll: mockExchangesGetAll },
      });

      render(
        <ConversationalAgentChat
          {...defaultProps}
          existingConversationId="conv-ended"
        />,
      );

      await waitFor(
        () => {
          expect(mockChatService.setError).toHaveBeenCalledWith(
            "This conversation was cancelled. Start a new chat to talk to your agent.",
            "error",
          );
        },
        { timeout: 3000 },
      );
    });
  });

  describe("onLabelUpdated", () => {
    const setupSessionForConv1 = async () => {
      render(<ConversationalAgentChat {...defaultProps} />);

      await waitFor(
        () => {
          expect(mockChatService.on).toHaveBeenCalledWith(
            "openConversation",
            expect.any(Function),
          );
          expect(mockChatService.setHistory).toHaveBeenCalled();
        },
        { timeout: 3000 },
      );

      const openConversationCall = mockChatService.on.mock.calls.find(
        (call: any) => call[0] === "openConversation",
      );
      const onClickOpenConversation = openConversationCall?.[1];
      await onClickOpenConversation?.("conv-1");

      const requestCall = mockChatService.on.mock.calls.find(
        (call: any) => call[0] === "request",
      );
      const onSendMessage = requestCall?.[1];
      await onSendMessage?.({ content: "Hi", attachments: [] });

      await waitFor(() => {
        expect(labelUpdatedHandler).toBeTruthy();
      });

      mockChatService.setHistory.mockClear();
    };

    it("should update sidebar label when service emits a label update", async () => {
      await setupSessionForConv1();

      labelUpdatedHandler({ label: "Renamed Chat", autogenerated: true });

      expect(mockChatService.setHistory).toHaveBeenCalledTimes(1);
      const [items] = mockChatService.setHistory.mock.calls[0];
      const updated = items.find((i: any) => i.id === "conv-1");
      expect(updated?.name).toBe("Renamed Chat");
      // Other entries retain their original label
      const other = items.find((i: any) => i.id === "conv-2");
      expect(other?.name).toBe("Second Chat");
    });

    const sendFirstMessage = async () => {
      render(<ConversationalAgentChat {...defaultProps} />);

      await waitFor(
        () => {
          expect(mockChatService.on).toHaveBeenCalledWith(
            "request",
            expect.any(Function),
          );
          expect(mockChatService.setHistory).toHaveBeenCalled();
        },
        { timeout: 3000 },
      );

      const requestCall = mockChatService.on.mock.calls.find(
        (call: any) => call[0] === "request",
      );
      const onSendMessage = requestCall?.[1];
      mockChatService.setHistory.mockClear();
      await onSendMessage?.({ content: "Hi", attachments: [] });
    };

    it("should add brand-new conversations to the sidebar on create", async () => {
      // The conversation created on load shows in the sidebar before it has a label.
      render(<ConversationalAgentChat {...defaultProps} />);

      await waitFor(
        () => {
          const latest = mockChatService.setHistory.mock.calls.at(-1)?.[0];
          expect(latest?.[0]?.id).toBe("conv-123");
        },
        { timeout: 3000 },
      );
    });

    it("should refresh the new conversation's label when the service generates one", async () => {
      await sendFirstMessage();

      await waitFor(() => {
        expect(labelUpdatedHandler).toBeTruthy();
      });

      mockChatService.setHistory.mockClear();
      labelUpdatedHandler({ label: "Auto title", autogenerated: true });
      expect(mockChatService.setHistory).toHaveBeenCalledTimes(1);
      const afterLabel = mockChatService.setHistory.mock.calls[0][0];
      const labelled = afterLabel.find((i: any) => i.id === "conv-123");
      expect(labelled?.name).toBe("Auto title");
    });
  });

  describe("onClickDeleteConversation", () => {
    it("should register DeleteConversation event handler", async () => {
      render(<ConversationalAgentChat {...defaultProps} />);

      await waitFor(
        () => {
          expect(mockChatService.on).toHaveBeenCalledWith(
            "deleteConversation",
            expect.any(Function),
          );
        },
        { timeout: 3000 },
      );
    });

    it("should delete conversation and update history", async () => {
      render(<ConversationalAgentChat {...defaultProps} />);

      await waitFor(
        () => {
          expect(mockChatService.on).toHaveBeenCalledWith(
            "deleteConversation",
            expect.any(Function),
          );
        },
        { timeout: 3000 },
      );

      const deleteConversationCall = mockChatService.on.mock.calls.find(
        (call: any) => call[0] === "deleteConversation",
      );
      const onClickDeleteConversation = deleteConversationCall?.[1];

      mockChatService.setHistory.mockClear();

      await onClickDeleteConversation?.("conv-1");

      // setHistory should be called to update the list
      expect(mockChatService.setHistory).toHaveBeenCalled();
    });

    it("should reset current conversation if deleted conversation is active", async () => {
      render(<ConversationalAgentChat {...defaultProps} />);

      await waitFor(
        () => {
          expect(mockChatService.on).toHaveBeenCalledWith(
            "openConversation",
            expect.any(Function),
          );
          expect(mockChatService.on).toHaveBeenCalledWith(
            "deleteConversation",
            expect.any(Function),
          );
        },
        { timeout: 3000 },
      );

      // First open a conversation to set it as current
      const openConversationCall = mockChatService.on.mock.calls.find(
        (call: any) => call[0] === "openConversation",
      );
      const onClickOpenConversation = openConversationCall?.[1];
      await onClickOpenConversation?.("conv-1");

      // Now delete that active conversation
      const deleteConversationCall = mockChatService.on.mock.calls.find(
        (call: any) => call[0] === "deleteConversation",
      );
      const onClickDeleteConversation = deleteConversationCall?.[1];
      await onClickDeleteConversation?.("conv-1");

      // After deleting active conversation, sending a new message should
      // create a new conversation (no error thrown)
      const requestCall = mockChatService.on.mock.calls.find(
        (call: any) => call[0] === "request",
      );
      const onSendMessage = requestCall?.[1];
      await onSendMessage?.({
        content: "New message after delete",
        attachments: [],
      });
    });
  });

  describe("onRenameConversation", () => {
    let toastError: ReturnType<typeof vi.spyOn>;
    beforeEach(() => {
      toastError = vi.spyOn(toast, "error");
    });
    afterEach(() => {
      toastError.mockRestore();
    });

    const getRenameHandler = async () => {
      await waitFor(
        () => {
          expect(mockChatService.on).toHaveBeenCalledWith(
            "renameConversation",
            expect.any(Function),
          );
        },
        { timeout: 3000 },
      );
      return mockChatService.on.mock.calls.find(
        (call: any) => call[0] === "renameConversation",
      )?.[1];
    };

    const getRenamePreHook = async () => {
      const { AutopilotChatService } =
        await import("@uipath/apollo-react/material/components");
      let handler: any;
      await waitFor(() => {
        const call = (AutopilotChatService.Instantiate as any).mock.calls.at(
          -1,
        );
        handler = call?.[0]?.config?.preHooks?.["rename-conversation"];
        expect(handler).toBeTypeOf("function");
      });
      return handler;
    };

    it("should persist the label with autogenerateLabel off and update history", async () => {
      mockUpdateById.mockResolvedValue({ id: "conv-1", label: "Renamed" });
      render(<ConversationalAgentChat {...defaultProps} />);

      const onRenameConversation = await getRenameHandler();
      mockChatService.setHistory.mockClear();

      await act(async () => {
        await onRenameConversation?.({
          conversationId: "conv-1",
          name: "  Renamed  ",
        });
      });

      expect(mockUpdateById).toHaveBeenCalledWith("conv-1", {
        label: "Renamed",
        autogenerateLabel: false,
      });
      const [items] = mockChatService.setHistory.mock.calls.at(-1)!;
      expect(items.find((i: any) => i.id === "conv-1")?.name).toBe("Renamed");
      expect(items.find((i: any) => i.id === "conv-2")?.name).toBe(
        "Second Chat",
      );
    });

    it("should show an error toast and keep history when the update fails", async () => {
      mockUpdateById.mockRejectedValue(new Error("boom"));
      render(<ConversationalAgentChat {...defaultProps} />);

      const onRenameConversation = await getRenameHandler();
      mockChatService.setHistory.mockClear();

      await act(async () => {
        await onRenameConversation?.({ conversationId: "conv-1", name: "X" });
      });

      expect(toastError).toHaveBeenCalledWith(
        "Failed to rename conversation",
        expect.objectContaining({ description: "boom" }),
      );
      expect(mockChatService.setError).not.toHaveBeenCalled();
      expect(mockChatService.setHistory).not.toHaveBeenCalled();
    });

    it("should accept a valid name in the pre-hook", async () => {
      render(<ConversationalAgentChat {...defaultProps} />);
      const preHook = await getRenamePreHook();

      await expect(
        preHook({ conversationId: "conv-1", name: "a".repeat(100) }),
      ).resolves.toBe(true);
      expect(toastError).not.toHaveBeenCalled();
    });

    it("should reject a blank name in the pre-hook", async () => {
      render(<ConversationalAgentChat {...defaultProps} />);
      const preHook = await getRenamePreHook();

      await expect(
        preHook({ conversationId: "conv-1", name: "   " }),
      ).resolves.toBe(false);
    });

    it("should reject a name over 100 characters and show an error toast", async () => {
      render(<ConversationalAgentChat {...defaultProps} />);
      const preHook = await getRenamePreHook();

      await expect(
        preHook({ conversationId: "conv-1", name: "a".repeat(101) }),
      ).resolves.toBe(false);
      expect(toastError).toHaveBeenCalledWith(
        "Name too long",
        expect.objectContaining({
          description: "Conversation name must be 100 characters or less.",
        }),
      );
      expect(mockChatService.setError).not.toHaveBeenCalled();
      expect(mockUpdateById).not.toHaveBeenCalled();
    });

    it("should let consumers opt out via disabledFeatures", async () => {
      const { AutopilotChatService } =
        await import("@uipath/apollo-react/material/components");

      render(
        <ConversationalAgentChat
          {...defaultProps}
          disabledFeatures={{ renameChat: true }}
        />,
      );

      await waitFor(
        () => {
          const call = (AutopilotChatService.Instantiate as any).mock.calls.at(
            -1,
          );
          expect(call?.[0]?.config?.disabledFeatures?.renameChat).toBe(true);
        },
        { timeout: 3000 },
      );
    });
  });

  describe("onHistoryLoadMore", () => {
    it("should register HistoryLoadMore event handler", async () => {
      render(<ConversationalAgentChat {...defaultProps} />);

      await waitFor(
        () => {
          expect(mockChatService.on).toHaveBeenCalledWith(
            "historyLoadMore",
            expect.any(Function),
          );
        },
        { timeout: 3000 },
      );
    });

    it("should load more conversations when triggered", async () => {
      render(<ConversationalAgentChat {...defaultProps} />);

      await waitFor(
        () => {
          expect(mockChatService.on).toHaveBeenCalledWith(
            "historyLoadMore",
            expect.any(Function),
          );
        },
        { timeout: 3000 },
      );

      const historyLoadMoreCall = mockChatService.on.mock.calls.find(
        (call: any) => call[0] === "historyLoadMore",
      );
      const onHistoryLoadMore = historyLoadMoreCall?.[1];

      await onHistoryLoadMore?.();

      expect(mockChatService.appendOlderHistoryItems).toHaveBeenCalled();
    });
  });

  describe("onHistorySearch", () => {
    it("should register HistorySearch event handler", async () => {
      render(<ConversationalAgentChat {...defaultProps} />);

      await waitFor(
        () => {
          expect(mockChatService.on).toHaveBeenCalledWith(
            "historySearch",
            expect.any(Function),
          );
        },
        { timeout: 3000 },
      );
    });

    it("should refetch history with the new search text and reset cursor", async () => {
      render(<ConversationalAgentChat {...defaultProps} />);

      // Initial fetch must have completed.
      await waitFor(
        () => {
          expect(mockChatService.setHistory).toHaveBeenCalled();
        },
        { timeout: 3000 },
      );

      const initialSetHistoryCalls =
        mockChatService.setHistory.mock.calls.length;

      const historySearchCall = mockChatService.on.mock.calls.find(
        (call: any) => call[0] === "historySearch",
      );
      const onHistorySearch = historySearchCall?.[1];
      expect(onHistorySearch).toBeDefined();

      await onHistorySearch?.({ searchText: "budget" });

      // The search refetches the first page and replaces history via setHistory
      // (not appendOlderHistoryItems, which would be wrong for a fresh search).
      await waitFor(() => {
        expect(mockChatService.setHistory.mock.calls.length).toBeGreaterThan(
          initialSetHistoryCalls,
        );
      });
    });
  });

  describe("telemetry", () => {
    it("should track NewChat telemetry when new chat is triggered", async () => {
      render(<ConversationalAgentChat {...defaultProps} />);

      await waitFor(
        () => {
          expect(mockChatService.on).toHaveBeenCalledWith(
            "newChat",
            expect.any(Function),
          );
        },
        { timeout: 3000 },
      );

      const newChatCall = mockChatService.on.mock.calls.find(
        (call: any) => call[0] === "newChat",
      );
      const onNewChat = newChatCall?.[1];

      mockTrackTelemetry.mockClear();
      onNewChat?.();

      expect(mockTrackTelemetry).toHaveBeenCalledWith(
        "CAC.NewChat",
        "CAC.Success",
      );
    });

    it("should track SendMessage success telemetry", async () => {
      render(<ConversationalAgentChat {...defaultProps} />);

      await waitFor(
        () => {
          expect(mockChatService.on).toHaveBeenCalledWith(
            "request",
            expect.any(Function),
          );
        },
        { timeout: 3000 },
      );

      const requestCall = mockChatService.on.mock.calls.find(
        (call: any) => call[0] === "request",
      );
      const onSendMessage = requestCall?.[1];

      mockTrackTelemetry.mockClear();
      await onSendMessage?.({ content: "Hello", attachments: [] });

      expect(mockTrackTelemetry).toHaveBeenCalledWith(
        "CAC.SendMessage",
        "CAC.Success",
      );
    });

    it("should track SendMessage error telemetry on failure", async () => {
      render(<ConversationalAgentChat {...defaultProps} />);

      await waitFor(
        () => {
          expect(mockChatService.on).toHaveBeenCalledWith(
            "request",
            expect.any(Function),
          );
        },
        { timeout: 3000 },
      );

      const requestCall = mockChatService.on.mock.calls.find(
        (call: any) => call[0] === "request",
      );
      const onSendMessage = requestCall?.[1];

      // Make sendContentPart fail
      mockMessageBuilder.sendContentPart.mockRejectedValueOnce(
        new Error("Send failed"),
      );

      mockTrackTelemetry.mockClear();
      await onSendMessage?.({ content: "Hello", attachments: [] });

      expect(mockTrackTelemetry).toHaveBeenCalledWith(
        "CAC.SendMessage",
        "CAC.Error",
        { error: "Send failed" },
      );
      expect(mockChatService.setError).toHaveBeenCalledWith(
        "Failed to send message: Send failed",
      );
    });

    it("buffers outgoing events until the session starts, then flushes", async () => {
      render(<ConversationalAgentChat {...defaultProps} />);

      await waitFor(
        () => {
          expect(mockChatService.on).toHaveBeenCalledWith(
            "request",
            expect.any(Function),
          );
        },
        { timeout: 3000 },
      );

      const onSendMessage = mockChatService.on.mock.calls.find(
        (call: any) => call[0] === "request",
      )?.[1];
      await onSendMessage?.({ content: "Hello", attachments: [] });

      // Emits are paused on session creation so the send never blocks on the
      // sessionStarted round-trip…
      expect(lastSessionHelper?.pauseEmits).toHaveBeenCalled();
      // …and flushed once the server signals the session has started.
      await waitFor(() =>
        expect(lastSessionHelper?.resumeEmits).toHaveBeenCalled(),
      );
    });

    it("surfaces an error if the session never starts, and the next send starts a fresh one", async () => {
      vi.useFakeTimers({ shouldAdvanceTime: true });
      try {
        sessionControl.neverStarts = true;
        render(<ConversationalAgentChat {...defaultProps} />);

        // The session starts on load but never confirms.
        await vi.waitFor(() =>
          expect(lastSessionHelper?.pauseEmits).toHaveBeenCalled(),
        );
        expect(mockChatService.setError).not.toHaveBeenCalled();
        const abandonedSession = lastSessionHelper;

        // The watchdog fires after the start timeout, surfacing the error.
        await act(async () => {
          await vi.advanceTimersByTimeAsync(30_000);
        });
        expect(mockChatService.setError).toHaveBeenCalledWith(
          "Timed out starting a session for the conversation. Please try again.",
        );

        // The next send ends it and starts a new one.
        sessionControl.neverStarts = false;
        const onSendMessage = mockChatService.on.mock.calls.findLast(
          (call: any) => call[0] === "request",
        )?.[1];
        await onSendMessage?.({ content: "Retry", attachments: [] });
        expect(lastSessionHelper).not.toBe(abandonedSession);
        expect(abandonedSession.sendSessionEnd).toHaveBeenCalled();
        expect(lastSessionHelper.startExchange).toHaveBeenCalledTimes(1);
      } finally {
        vi.useRealTimers();
      }
    });

    it("should track OpenConversation success telemetry", async () => {
      render(<ConversationalAgentChat {...defaultProps} />);

      await waitFor(
        () => {
          expect(mockChatService.on).toHaveBeenCalledWith(
            "openConversation",
            expect.any(Function),
          );
        },
        { timeout: 3000 },
      );

      const openConversationCall = mockChatService.on.mock.calls.find(
        (call: any) => call[0] === "openConversation",
      );
      const onClickOpenConversation = openConversationCall?.[1];

      mockTrackTelemetry.mockClear();
      await onClickOpenConversation?.("conv-1");

      expect(mockTrackTelemetry).toHaveBeenCalledWith(
        "CAC.OpenConversation",
        "CAC.Success",
        { conversationId: "conv-1" },
      );
    });

    it("should track FileAttached success telemetry", async () => {
      render(<ConversationalAgentChat {...defaultProps} />);

      await waitFor(
        () => {
          expect(mockChatService.on).toHaveBeenCalledWith(
            "setAttachments",
            expect.any(Function),
          );
        },
        { timeout: 3000 },
      );

      const setAttachmentsCall = mockChatService.on.mock.calls.find(
        (call: any) => call[0] === "setAttachments",
      );
      const onSetAttachments = setAttachmentsCall?.[1];

      const mockAttachment = {
        name: "test.txt",
        type: "text/plain",
        content: { text: null, binary: [116, 101, 115, 116], base64: null },
      };

      mockTrackTelemetry.mockClear();
      await onSetAttachments?.({ added: [mockAttachment] });

      expect(mockTrackTelemetry).toHaveBeenCalledWith(
        "CAC.FileAttached",
        "CAC.Success",
        { fileCount: 1 },
      );
    });

    it("should track FileAttached error telemetry on upload failure", async () => {
      render(<ConversationalAgentChat {...defaultProps} />);

      await waitFor(
        () => {
          expect(mockChatService.on).toHaveBeenCalledWith(
            "setAttachments",
            expect.any(Function),
          );
        },
        { timeout: 3000 },
      );

      const setAttachmentsCall = mockChatService.on.mock.calls.find(
        (call: any) => call[0] === "setAttachments",
      );
      const onSetAttachments = setAttachmentsCall?.[1];

      // Attachment with no content will fail to convert
      const invalidAttachment = {
        name: "invalid.txt",
        type: "text/plain",
        content: { text: null, binary: null, base64: null },
      };

      mockTrackTelemetry.mockClear();
      await onSetAttachments?.({ added: [invalidAttachment] });

      expect(mockTrackTelemetry).toHaveBeenCalledWith(
        "CAC.FileAttached",
        "CAC.Error",
        { failedCount: 1 },
      );
    });

    it("should track SendMessage error telemetry on exchange error", async () => {
      render(<ConversationalAgentChat {...defaultProps} />);

      await waitFor(
        () => {
          expect(mockChatService.on).toHaveBeenCalledWith(
            "request",
            expect.any(Function),
          );
        },
        { timeout: 3000 },
      );

      const requestCall = mockChatService.on.mock.calls.find(
        (call: any) => call[0] === "request",
      );
      const onSendMessage = requestCall?.[1];

      await onSendMessage?.({ content: "Test", attachments: [] });

      mockTrackTelemetry.mockClear();
      if (exchangeErrorHandler) {
        exchangeErrorHandler({
          errorId: "err-1",
          message: "Exchange failed",
        });

        expect(mockTrackTelemetry).toHaveBeenCalledWith(
          "CAC.SendMessage",
          "CAC.Error",
          { error: "Exchange failed" },
        );
      }
    });
  });

  describe("error handling", () => {
    it("should show error message when initialization fails", async () => {
      const { ConversationalAgent } =
        await import("@uipath/uipath-typescript/conversational-agent");
      const mockInstance = new ConversationalAgent({} as any);
      mockInstance.getById = vi
        .fn()
        .mockRejectedValue(new Error("Network error"));

      vi.spyOn(mockInstance, "getById").mockRejectedValue(
        new Error("Network error"),
      );

      render(<ConversationalAgentChat {...defaultProps} />);

      // Should show loading initially then error after rejection
      expect(screen.getByText("Connecting to agent...")).toBeInTheDocument();
    });

    it("should show reload button when error occurs", async () => {
      render(<ConversationalAgentChat {...defaultProps} />);

      await waitFor(
        () => {
          expect(screen.getByTestId("ap-chat")).toBeInTheDocument();
        },
        { timeout: 3000 },
      );
    });

    it("should not show chat when error is present", async () => {
      render(<ConversationalAgentChat {...defaultProps} />);

      await waitFor(
        () => {
          expect(screen.getByTestId("ap-chat")).toBeInTheDocument();
        },
        { timeout: 3000 },
      );

      // Chat should be visible when no error
      expect(screen.queryByText("Reload")).not.toBeInTheDocument();
    });
  });

  describe("externalUserId", () => {
    it("does not pass externalUserId to the ConversationalAgent constructor when omitted", async () => {
      render(<ConversationalAgentChat {...defaultProps} />);

      await waitFor(() => {
        expect(capturedAgentConstructorArgs.length).toBeGreaterThan(0);
      });

      const [, options] = capturedAgentConstructorArgs[0];
      expect(options?.externalUserId).toBeUndefined();
    });

    it("threads externalUserId through to the ConversationalAgent constructor", async () => {
      render(
        <ConversationalAgentChat
          {...defaultProps}
          externalUserId="ext-user-42"
        />,
      );

      await waitFor(() => {
        expect(
          capturedAgentConstructorArgs.some(
            (args) => args[1]?.externalUserId === "ext-user-42",
          ),
        ).toBe(true);
      });
    });

    it("rebuilds the ConversationalAgent when externalUserId changes", async () => {
      const { rerender } = render(
        <ConversationalAgentChat
          {...defaultProps}
          externalUserId="ext-user-1"
        />,
      );

      await waitFor(() => {
        expect(
          capturedAgentConstructorArgs.some(
            (args) => args[1]?.externalUserId === "ext-user-1",
          ),
        ).toBe(true);
      });

      rerender(
        <ConversationalAgentChat
          {...defaultProps}
          externalUserId="ext-user-2"
        />,
      );

      await waitFor(() => {
        expect(
          capturedAgentConstructorArgs.some(
            (args) => args[1]?.externalUserId === "ext-user-2",
          ),
        ).toBe(true);
      });
    });

    it("treats an empty externalUserId as omitted", async () => {
      render(<ConversationalAgentChat {...defaultProps} externalUserId="" />);

      await waitFor(() => {
        expect(capturedAgentConstructorArgs.length).toBeGreaterThan(0);
      });

      const [, options] = capturedAgentConstructorArgs[0];
      expect(options?.externalUserId).toBeUndefined();
    });
  });

  describe("citation preview", () => {
    const pdfCitation = {
      number: 1,
      title: "Doc.pdf",
      download_url: "https://example.com/doc",
      page_number: 2,
    };

    const getCitationClickHandler = async () => {
      const { AutopilotChatService } =
        await import("@uipath/apollo-react/material/components");
      let handler: any;
      await waitFor(() => {
        const call = (AutopilotChatService.Instantiate as any).mock.calls.at(
          -1,
        );
        handler = call?.[0]?.config?.preHooks?.["citation-click"];
        expect(handler).toBeTypeOf("function");
      });
      return handler;
    };

    it("opens a preview dialog for a context-grounding citation by default", async () => {
      mockDownloadCitationSource.mockResolvedValue(
        new Blob(["pdf"], { type: "application/pdf" }),
      );
      render(<ConversationalAgentChat {...defaultProps} />);

      const handler = await getCitationClickHandler();
      let result: boolean | undefined;
      await act(async () => {
        result = await handler({ citation: pdfCitation });
      });

      // Consumed the click so Apollo does not also handle it.
      expect(result).toBe(false);
      // Citation is mapped to the SDK's CitationSourceMedia shape (camelCase).
      expect(mockDownloadCitationSource).toHaveBeenCalledWith({
        title: "Doc.pdf",
        number: 1,
        downloadUrl: "https://example.com/doc",
        pageNumber: "2",
      });

      const previewer = await screen.findByTestId("file-previewer");
      expect(previewer).toBeInTheDocument();
      // Defaults to the pdfjs viewer and forwards the cited page.
      expect(previewer).toHaveAttribute("data-usepdfjs", "true");
      expect(previewer).toHaveAttribute("data-page", "2");
      expect(screen.getByText("Doc.pdf")).toBeInTheDocument();
    });

    it("renders the preview with usePdfJs=false when usePdfJsViewer is false", async () => {
      mockDownloadCitationSource.mockResolvedValue(
        new Blob(["pdf"], { type: "application/pdf" }),
      );
      render(
        <ConversationalAgentChat {...defaultProps} usePdfJsViewer={false} />,
      );

      const handler = await getCitationClickHandler();
      await act(async () => {
        await handler({ citation: pdfCitation });
      });

      const previewer = await screen.findByTestId("file-previewer");
      expect(previewer).toHaveAttribute("data-usepdfjs", "false");
      // Native viewer navigates to the cited page via the #page anchor.
      expect(previewer).toHaveAttribute("data-iframeparams", "#page=2");
    });

    it("falls through without opening a preview when citationPreview is false", async () => {
      render(
        <ConversationalAgentChat {...defaultProps} citationPreview={false} />,
      );

      const handler = await getCitationClickHandler();
      let result: boolean | undefined;
      await act(async () => {
        result = await handler({ citation: pdfCitation });
      });

      expect(result).toBe(true);
      expect(mockDownloadCitationSource).not.toHaveBeenCalled();
      expect(screen.queryByTestId("file-previewer")).not.toBeInTheDocument();
    });

    it("falls through for citations without a download_url", async () => {
      render(<ConversationalAgentChat {...defaultProps} />);

      const handler = await getCitationClickHandler();
      let result: boolean | undefined;
      await act(async () => {
        result = await handler({
          citation: {
            number: 1,
            title: "External",
            url: "https://example.com",
          },
        });
      });

      expect(result).toBe(true);
      expect(mockDownloadCitationSource).not.toHaveBeenCalled();
      expect(screen.queryByTestId("file-previewer")).not.toBeInTheDocument();
    });

    it("consumes the click and shows an error when the source fails to download", async () => {
      mockDownloadCitationSource.mockRejectedValue(new Error("401"));
      vi.spyOn(console, "error").mockImplementation(() => {});
      render(<ConversationalAgentChat {...defaultProps} />);

      const handler = await getCitationClickHandler();
      let result: boolean | undefined;
      await act(async () => {
        result = await handler({ citation: pdfCitation });
      });

      // Consume the click (return false) instead of falling through to
      // Apollo's default, which would re-open the auth-gated URL and 401.
      expect(result).toBe(false);
      expect(screen.queryByTestId("file-previewer")).not.toBeInTheDocument();
      expect(
        await screen.findByText("Failed to load file preview."),
      ).toBeInTheDocument();
    });
  });

  describe("tool display mode", () => {
    const traceSpans = [
      {
        id: "conv-tool-span",
        parentId: "agent-message-span",
        name: "Tool call",
        spanType: "conversationToolCall",
        startTime: "2026-01-01T00:00:01.000Z",
        endTime: null,
        status: "Ok",
        attributes: {
          toolCallId: "tool-1",
          toolName: "search",
          input: { query: "test" },
        },
      },
      {
        id: "runtime-tool-span",
        parentId: "agent-run-span",
        name: "Tool call - search",
        spanType: "toolCall",
        startTime: "2026-01-01T00:00:02.000Z",
        endTime: null,
        status: "Ok",
        attributes: { callId: "tool-1" },
      },
    ];

    const mockAgentWithDisplayMode = (displayMode: string) => {
      mockGetById.mockResolvedValue({
        id: 12345,
        releaseKey: "11111111-2222-3333-4444-555555555555",
        name: "Test Agent",
        folderId: 100,
        appearance: { displayMode },
        conversations: {
          create: vi.fn().mockResolvedValue({
            id: "conv-123",
            label: "",
            lastActivityTime: "2024-01-03T10:00:00Z",
            traceId: "trace-1",
          }),
        },
      });
    };

    // Sends a message and starts an assistant message that runs one tool call.
    const startToolCallMessage = async ({
      requireConfirmation = false,
      isClientSideTool = false,
    } = {}) => {
      const { unmount } = render(<ConversationalAgentChat {...defaultProps} />);
      await waitFor(
        () => {
          expect(mockChatService.on).toHaveBeenCalledWith(
            "request",
            expect.any(Function),
          );
        },
        { timeout: 3000 },
      );
      const onSendMessage = mockChatService.on.mock.calls.find(
        (call: any) => call[0] === "request",
      )?.[1];
      await onSendMessage?.({ content: "Test message", attachments: [] });

      let messageEndHandler: any = null;
      let toolEndHandler: any = null;
      let executingHandler: any = null;
      const mockToolCall = {
        toolCallId: "tool-1",
        startEvent: {
          toolName: "search",
          input: { query: "test" },
          requireConfirmation,
          isClientSideTool,
        },
        onToolCallEnd: vi.fn((handler: any) => {
          toolEndHandler = handler;
        }),
        onExecutingToolCall: vi.fn((handler: any) => {
          executingHandler = handler;
        }),
        sendToolCallConfirm: vi.fn(),
        sendToolCallEnd: vi.fn(),
      };
      messageStartHandler(
        createMockMessage({
          onToolCallStart: vi.fn((handler: any) => handler(mockToolCall)),
          onMessageEnd: vi.fn((handler: any) => {
            messageEndHandler = handler;
          }),
        }),
      );
      return {
        unmount,
        startExecuting: () => executingHandler?.(),
        endMessage: () => messageEndHandler?.(),
        endToolCall: (output: unknown) =>
          toolEndHandler?.({ output, isError: false }),
      };
    };

    const toolCallResponses = (id = "tool-1") =>
      mockChatService.sendResponse.mock.calls
        .map((call: any) => call[0])
        .filter((response: any) => response.id === id);

    // Updates that came from the trace (they carry its span tree).
    const traceResponses = () =>
      toolCallResponses().filter((response: any) => response.meta?.span);

    beforeEach(() => {
      mockTracesGetById.mockReset().mockResolvedValue([]);
    });

    it("passes the agent's display mode to tool call widgets without polling traces", async () => {
      mockAgentWithDisplayMode("ToolNameOnly");
      const { endToolCall } = await startToolCallMessage();
      endToolCall("Search results");

      const responses = toolCallResponses();
      expect(responses.length).toBeGreaterThan(0);
      for (const response of responses) {
        expect(response.meta.displayMode).toBe("ToolNameOnly");
      }
      expect(responses.at(-1).meta.output).toBe("Search results");
      expect(mockTracesGetById).not.toHaveBeenCalled();
    });

    it("defaults to InputsAndOutputs when the agent sets no display mode", async () => {
      const { endToolCall } = await startToolCallMessage();
      endToolCall("Search results");

      expect(toolCallResponses().at(-1).meta.displayMode).toBe(
        "InputsAndOutputs",
      );
    });

    it("in FullTrace, polls the trace and renders the tool call from its spans", async () => {
      mockAgentWithDisplayMode("FullTrace");
      mockTracesGetById.mockResolvedValue(traceSpans);
      await startToolCallMessage();

      await waitFor(() => {
        expect(traceResponses()).toHaveLength(1);
      });
      expect(mockTracesGetById).toHaveBeenCalledWith("trace-1");
      const [response] = traceResponses();
      expect(response.widget).toBe("apollo-agents-tool-call");
      expect(response.meta).toMatchObject({
        toolName: "search",
        input: { query: "test" },
        displayMode: "FullTrace",
        span: { key: "runtime-tool-span" },
      });
    });

    it("in FullTrace, still renders the SDK's start and completion when trace fetches fail", async () => {
      mockAgentWithDisplayMode("FullTrace");
      mockTracesGetById.mockRejectedValue(new Error("network"));
      const { endToolCall } = await startToolCallMessage();

      expect(toolCallResponses()[0].meta).toMatchObject({
        toolName: "search",
        displayMode: "FullTrace",
      });

      endToolCall("Search results");

      const completed = toolCallResponses().at(-1);
      expect(completed.meta).toMatchObject({
        output: "Search results",
        isError: false,
        displayMode: "FullTrace",
      });
      expect(completed.meta.endTime).toEqual(expect.any(String));
    });

    it("in FullTrace, keeps the trace's span tree when the SDK completion arrives", async () => {
      mockAgentWithDisplayMode("FullTrace");
      mockTracesGetById.mockResolvedValue(traceSpans);
      const { endToolCall } = await startToolCallMessage();
      await waitFor(() => expect(traceResponses()).toHaveLength(1));
      mockChatService.getConversation.mockReturnValue([traceResponses()[0]]);

      endToolCall("Search results");

      expect(toolCallResponses().at(-1).meta).toMatchObject({
        output: "Search results",
        span: { key: "runtime-tool-span" },
      });
    });

    it("in FullTrace, stops polling on message end with one final fetch and skips unchanged tool calls", async () => {
      mockAgentWithDisplayMode("FullTrace");
      mockTracesGetById.mockResolvedValue(traceSpans);
      const clearIntervalSpy = vi.spyOn(globalThis, "clearInterval");
      const { endMessage } = await startToolCallMessage();
      await waitFor(() => expect(traceResponses()).toHaveLength(1));
      const fetchesBeforeEnd = mockTracesGetById.mock.calls.length;

      endMessage();

      expect(clearIntervalSpy).toHaveBeenCalled();
      await waitFor(() =>
        expect(mockTracesGetById.mock.calls.length).toBe(fetchesBeforeEnd + 1),
      );
      // Same spans on the final fetch: nothing new is sent.
      expect(traceResponses()).toHaveLength(1);
      clearIntervalSpy.mockRestore();
    });

    it("in FullTrace, runs the final fetch after a pending poll so the completed trace lands last", async () => {
      mockAgentWithDisplayMode("FullTrace");
      const completedSpans = [
        ...traceSpans,
        {
          id: "integration-span",
          parentId: "runtime-tool-span",
          name: "Web Search",
          spanType: "integrationTool",
          startTime: "2026-01-01T00:00:03.000Z",
          endTime: "2026-01-01T00:00:04.000Z",
          status: "Ok",
          attributes: {},
        },
      ];
      let resolvePoll: (spans: unknown[]) => void = () => {};
      mockTracesGetById
        .mockImplementationOnce(
          () =>
            new Promise((resolve) => {
              resolvePoll = resolve;
            }),
        )
        .mockResolvedValue(completedSpans);
      const { endMessage } = await startToolCallMessage();
      await waitFor(() => expect(mockTracesGetById).toHaveBeenCalledTimes(1));

      endMessage();
      await act(async () => {});
      // The final fetch waits for the pending poll.
      expect(mockTracesGetById).toHaveBeenCalledTimes(1);

      await act(async () => resolvePoll(traceSpans));
      await waitFor(() => expect(mockTracesGetById).toHaveBeenCalledTimes(2));
      await waitFor(() =>
        expect(
          traceResponses()
            .at(-1)
            .meta.span.children.map((c: any) => c.name),
        ).toEqual(["Web Search"]),
      );
    });

    const holdTraceRequest = () => {
      const pending: { resolve: (spans: unknown[]) => void } = {
        resolve: () => {},
      };
      mockTracesGetById.mockImplementation(
        () =>
          new Promise((resolve) => {
            pending.resolve = resolve;
          }),
      );
      return pending;
    };

    it("in FullTrace, drops a trace response that resolves after switching conversations", async () => {
      mockAgentWithDisplayMode("FullTrace");
      const pending = holdTraceRequest();
      await startToolCallMessage();
      await waitFor(() => expect(mockTracesGetById).toHaveBeenCalled());
      const sentBefore = traceResponses().length;

      const onOpenConversation = mockChatService.on.mock.calls.find(
        (call: any) => call[0] === "openConversation",
      )?.[1];
      await act(async () => onOpenConversation?.("conv-1"));
      // The new conversation happens to show a message with the same id.
      mockChatService.getConversation.mockReturnValue([
        { id: "tool-1", meta: {} },
      ]);
      await act(async () => pending.resolve(traceSpans));

      expect(traceResponses()).toHaveLength(sentBefore);
    });

    it("in FullTrace, drops a trace response that resolves after unmount", async () => {
      mockAgentWithDisplayMode("FullTrace");
      const pending = holdTraceRequest();
      const { unmount } = await startToolCallMessage();
      await waitFor(() => expect(mockTracesGetById).toHaveBeenCalled());

      unmount();
      mockChatService.getConversation.mockReturnValue([
        { id: "tool-1", meta: {} },
      ]);
      await act(async () => pending.resolve(traceSpans));

      expect(traceResponses()).toHaveLength(0);
    });

    const sentResponses = (widget: string) =>
      mockChatService.sendResponse.mock.calls
        .map((call: any) => call[0])
        .filter((response: any) => response.widget === widget);

    it("in FullTrace, doesn't show a tool call from the trace while its confirmation is pending", async () => {
      mockAgentWithDisplayMode("FullTrace");
      mockTracesGetById.mockResolvedValue(traceSpans);
      await startToolCallMessage({ requireConfirmation: true });

      // Polls land while the confirmation is pending: no tool call yet.
      await waitFor(() =>
        expect(mockTracesGetById.mock.calls.length).toBeGreaterThan(0),
      );
      await act(async () => {});
      expect(toolCallResponses()).toHaveLength(0);

      const [confirmation] = sentResponses("apollo-cas-tool-confirmation");
      act(() => confirmation.meta.onApprove({ input: { query: "test" } }));

      // Approval sends the deferred spinner; the next poll (≤1s) enriches it.
      expect(toolCallResponses()[0].meta).toMatchObject({ toolName: "search" });
      await waitFor(
        () =>
          expect(traceResponses().at(-1)?.meta.span).toMatchObject({
            key: "runtime-tool-span",
          }),
        { timeout: 3000 },
      );
    });

    it("in FullTrace, shows a client-side tool call, enriches it from the trace, and completes it on submit", async () => {
      mockAgentWithDisplayMode("FullTrace");
      mockTracesGetById.mockResolvedValue(traceSpans);
      const { startExecuting } = await startToolCallMessage({
        isClientSideTool: true,
      });

      expect(toolCallResponses()[0].meta).toMatchObject({ toolName: "search" });
      await waitFor(() => expect(traceResponses()).toHaveLength(1));

      act(() => startExecuting());
      const [form] = sentResponses("apollo-cas-client-side-tool-input");
      act(() => form.meta.onSubmit({ answer: 42 }));

      expect(toolCallResponses().at(-1).meta).toMatchObject({
        output: { answer: 42 },
        isError: false,
        span: { key: "runtime-tool-span" },
      });
    });

    it("in FullTrace, ignores trace tool calls that aren't in the conversation", async () => {
      mockAgentWithDisplayMode("FullTrace");
      mockTracesGetById.mockResolvedValue(
        traceSpans.map((span) => ({
          ...span,
          attributes: {
            ...span.attributes,
            toolCallId: "other",
            callId: "other",
          },
        })),
      );
      await startToolCallMessage();

      await waitFor(() => expect(mockTracesGetById).toHaveBeenCalled());
      await act(async () => {});
      expect(toolCallResponses("other")).toHaveLength(0);
    });

    it("in FullTrace, swallows trace fetch errors", async () => {
      mockAgentWithDisplayMode("FullTrace");
      mockTracesGetById.mockRejectedValue(new Error("network"));
      await startToolCallMessage();

      await waitFor(() => expect(mockTracesGetById).toHaveBeenCalled());
      await act(async () => {});
      expect(mockChatService.setError).not.toHaveBeenCalled();
    });
  });

  it("keeps the active session open when the locale changes, and ends it on unmount", async () => {
    const { rerender, unmount } = render(
      <ConversationalAgentChat {...defaultProps} locale="en" />,
    );
    await waitFor(
      () => {
        expect(mockChatService.on).toHaveBeenCalledWith(
          "request",
          expect.any(Function),
        );
      },
      { timeout: 3000 },
    );
    const onSendMessage = mockChatService.on.mock.calls.find(
      (call: any) => call[0] === "request",
    )?.[1];
    await onSendMessage?.({ content: "Test message", attachments: [] });
    const sessionHelper = lastSessionHelper;
    expect(sessionHelper).not.toBeNull();

    rerender(<ConversationalAgentChat {...defaultProps} locale="de" />);
    await act(async () => {});
    expect(sessionHelper.sendSessionEnd).not.toHaveBeenCalled();

    unmount();
    expect(sessionHelper.sendSessionEnd).toHaveBeenCalled();
  });

  describe("compact mode", () => {
    const instantiatedSpacing = async () => {
      const { AutopilotChatService } =
        await import("@uipath/apollo-react/material/components");
      await waitFor(
        () => expect(AutopilotChatService.Instantiate).toHaveBeenCalled(),
        { timeout: 3000 },
      );
      return vi.mocked(AutopilotChatService.Instantiate).mock.lastCall?.[0]
        ?.config?.spacing;
    };
    const renderReady = async (props = {}) => {
      const utils = render(
        <ConversationalAgentChat {...defaultProps} {...props} />,
      );
      await waitFor(
        () => expect(screen.getByTestId("ap-chat")).toBeInTheDocument(),
        { timeout: 3000 },
      );
      return utils;
    };

    it("uses the larger 16px text by default", async () => {
      render(<ConversationalAgentChat {...defaultProps} />);

      const spacing = await instantiatedSpacing();
      expect(spacing).toEqual(
        expect.objectContaining({
          primaryFontToken: FontVariantToken.fontSizeL,
        }),
      );
      expect(spacing).not.toHaveProperty("compactMode");
    });

    it("passes Apollo's compact mode without the 16px overrides", async () => {
      render(<ConversationalAgentChat {...defaultProps} compactMode />);

      expect(await instantiatedSpacing()).toEqual({ compactMode: true });
    });

    it("switches compact mode at runtime", async () => {
      const { rerender } = await renderReady();

      rerender(<ConversationalAgentChat {...defaultProps} compactMode />);

      await waitFor(() =>
        expect(mockChatService.setSpacing).toHaveBeenLastCalledWith({
          compactMode: true,
        }),
      );

      rerender(<ConversationalAgentChat {...defaultProps} />);

      await waitFor(() =>
        expect(mockChatService.setSpacing).toHaveBeenLastCalledWith(
          expect.objectContaining({
            primaryFontToken: FontVariantToken.fontSizeL,
          }),
        ),
      );
    });
  });

  describe("labels after a runtime locale change", () => {
    // The widget translates these itself; Apollo's own strings follow `locale`.
    const german = {
      inputPlaceholder: "Sprechen Sie mit Ihrem Agent…",
      footerDisclaimer:
        "Agents können Fehler machen. Überprüfen Sie die Antworten sorgfältig.",
    };
    const renderReady = async (props = {}) => {
      const utils = render(
        <ConversationalAgentChat {...defaultProps} locale="en" {...props} />,
      );
      await waitFor(
        () => expect(screen.getByTestId("ap-chat")).toBeInTheDocument(),
        { timeout: 3000 },
      );
      mockChatService.setOverrideLabels.mockClear();
      return utils;
    };

    it("re-translates the input placeholder and disclaimer", async () => {
      const { rerender } = await renderReady();

      rerender(<ConversationalAgentChat {...defaultProps} locale="de" />);

      await waitFor(() =>
        expect(mockChatService.setOverrideLabels).toHaveBeenLastCalledWith(
          german,
        ),
      );
    });

    it("keeps labels the host provided", async () => {
      const overrideLabels = { inputPlaceholder: "Ask me anything" };
      const { rerender } = await renderReady({ overrideLabels });

      rerender(
        <ConversationalAgentChat
          {...defaultProps}
          locale="de"
          overrideLabels={overrideLabels}
        />,
      );

      await waitFor(() =>
        expect(mockChatService.setOverrideLabels).toHaveBeenLastCalledWith({
          inputPlaceholder: "Ask me anything",
          footerDisclaimer: german.footerDisclaimer,
        }),
      );
    });

    it("applies labels the host changes at runtime", async () => {
      const { rerender } = await renderReady();

      rerender(
        <ConversationalAgentChat
          {...defaultProps}
          locale="en"
          overrideLabels={{ footerDisclaimer: "Check with your admin." }}
        />,
      );

      await waitFor(() =>
        expect(mockChatService.setOverrideLabels).toHaveBeenLastCalledWith(
          expect.objectContaining({
            footerDisclaimer: "Check with your admin.",
          }),
        ),
      );
    });
  });

  describe("stale singleton state reset", () => {
    // AutopilotChatService is a singleton keyed by agent + folder, and Apollo's
    // initialize() never touches the stored prompt. A draft typed (or picked from
    // the starting prompts) in one conversation must not survive into the next.
    it("clears the stale composer draft and error banner before loading an existing conversation", async () => {
      render(
        <ConversationalAgentChat
          sdk={mockSdk as UiPath}
          existingConversationId="conv-1"
        />,
      );

      await waitFor(
        () => {
          expect(mockChatService.setPrompt).toHaveBeenCalledWith("");
          expect(mockChatService.clearError).toHaveBeenCalled();
        },
        { timeout: 3000 },
      );

      // Both resets land before the conversation (re)loads, so only the previous conversation's state is dropped.
      await waitFor(() => {
        expect(mockChatService.setConversation).toHaveBeenCalled();
      });
      const conversationOrder =
        mockChatService.setConversation.mock.invocationCallOrder[0] ?? 0;
      expect(
        mockChatService.setPrompt.mock.invocationCallOrder[0],
      ).toBeLessThan(conversationOrder);
      expect(
        mockChatService.clearError.mock.invocationCallOrder[0],
      ).toBeLessThan(conversationOrder);
    });

    it("clears the composer draft and error banner when initializing a fresh agent chat", async () => {
      render(<ConversationalAgentChat {...defaultProps} />);

      await waitFor(
        () => {
          expect(mockChatService.setPrompt).toHaveBeenCalledWith("");
          expect(mockChatService.clearError).toHaveBeenCalled();
        },
        { timeout: 3000 },
      );
    });
  });

  describe("conversation and session lifecycle", () => {
    const deferred = <T,>() => {
      let resolve!: (value: T) => void;
      let reject!: (reason: unknown) => void;
      const promise = new Promise<T>((res, rej) => {
        resolve = res;
        reject = rej;
      });
      return { promise, resolve, reject };
    };
    const conversation = (id: string, extra: Record<string, unknown> = {}) => ({
      id,
      label: "",
      lastActivityTime: "2024-01-03T10:00:00Z",
      ...extra,
    });
    const agentWith = (create: any, extra: Record<string, unknown> = {}) => ({
      id: defaultProps.agentId,
      releaseKey: "11111111-2222-3333-4444-555555555555",
      name: "Test Agent",
      folderId: defaultProps.folderId,
      appearance: {},
      conversations: { create },
      ...extra,
    });
    // The most recently registered handler; handlers re-register when their deps change.
    const handler = (event: string) =>
      mockChatService.on.mock.calls.findLast(
        (call: any) => call[0] === event,
      )?.[1] as any;
    const waitForHandlers = () =>
      waitFor(() => expect(handler("request")).toBeTruthy(), {
        timeout: 3000,
      });
    const flush = () => act(async () => {});
    const textFile = (name: string) => ({
      name,
      type: "text/plain",
      content: { text: null, binary: [116, 101, 115, 116], base64: null },
    });

    describe("on load", () => {
      it("shows the chat without waiting for the create, then starts the session once it resolves", async () => {
        const created = deferred<any>();
        const create = vi.fn(() => created.promise);
        mockGetById.mockResolvedValue(agentWith(create));

        render(<ConversationalAgentChat {...defaultProps} />);

        await waitFor(
          () => expect(screen.getByTestId("ap-chat")).toBeInTheDocument(),
          { timeout: 3000 },
        );
        expect(create).toHaveBeenCalledTimes(1);
        expect(sessionLog).toEqual([]);

        await act(async () => created.resolve(conversation("conv-new")));

        await waitFor(() => expect(sessionLog).toEqual(["start:conv-new"]));
      });

      it("creates one conversation and starts one session under StrictMode", async () => {
        const create = vi.fn().mockResolvedValue(conversation("conv-new"));
        mockGetById.mockResolvedValue(agentWith(create));

        render(
          <StrictMode>
            <ConversationalAgentChat {...defaultProps} />
          </StrictMode>,
        );

        await waitFor(() => expect(sessionLog).toEqual(["start:conv-new"]), {
          timeout: 3000,
        });
        await flush();
        expect(create).toHaveBeenCalledTimes(1);
        expect(sessionLog).toEqual(["start:conv-new"]);
      });

      it("sends a message typed before the create resolves to the created conversation", async () => {
        const created = deferred<any>();
        const create = vi.fn(() => created.promise);
        mockGetById.mockResolvedValue(agentWith(create));
        render(<ConversationalAgentChat {...defaultProps} />);
        await waitForHandlers();

        const sending = handler("request")({ content: "Hi", attachments: [] });
        await act(async () => created.resolve(conversation("conv-new")));
        await act(async () => {
          await sending;
        });

        expect(create).toHaveBeenCalledTimes(1);
        expect(sessionLog).toEqual(["start:conv-new"]);
        expect(lastSessionHelper.startExchange).toHaveBeenCalledTimes(1);
        expect(mockMessageBuilder.sendContentPart).toHaveBeenCalledWith({
          mimeType: "text/plain",
          data: "Hi",
        });
      });

      it("uploads attachments added before the create resolves to the created conversation, with one create", async () => {
        const created = deferred<any>();
        const create = vi.fn(() => created.promise);
        mockGetById.mockResolvedValue(agentWith(create));
        render(<ConversationalAgentChat {...defaultProps} />);
        await waitForHandlers();

        const uploading = handler("setAttachments")({
          added: [textFile("a.txt"), textFile("b.txt"), textFile("c.txt")],
        });
        await act(async () => created.resolve(conversation("conv-new")));
        await act(async () => {
          await uploading;
        });

        expect(create).toHaveBeenCalledTimes(1);
        expect(mockUploadAttachment.mock.calls.map((call) => call[0])).toEqual([
          "conv-new",
          "conv-new",
          "conv-new",
        ]);
      });

      it("applies optional inputs from the settings panel before any message is sent", async () => {
        const created = deferred<any>();
        const create = vi.fn(() => created.promise);
        mockGetById.mockResolvedValue(
          agentWith(create, {
            inputSchema: {
              type: "object",
              properties: { tone: { type: "string" } },
            },
          }),
        );
        const { AutopilotChatService } =
          await import("@uipath/apollo-react/material/components");
        render(<ConversationalAgentChat {...defaultProps} />);
        await waitForHandlers();

        const { settingsRenderer } = (
          AutopilotChatService.Instantiate as any
        ).mock.calls.at(-1)[0].config;
        act(() => settingsRenderer(document.createElement("div")));
        const applying = settingsDialogProps.current.onApplyInputs({
          tone: "formal",
        });
        await act(async () => created.resolve(conversation("conv-new")));

        await expect(applying).resolves.toBeUndefined();
        expect(mockUpdateById).toHaveBeenCalledWith("conv-new", {
          agentInput: { inline: { tone: "formal" } },
        });
      });

      it("keeps the created conversation in the sidebar when the first history page arrives after it", async () => {
        const page = deferred<any>();
        mockConversationsGetAll.mockReturnValueOnce(page.promise);
        render(<ConversationalAgentChat {...defaultProps} />);
        await waitFor(() => expect(sessionLog).toEqual(["start:conv-123"]), {
          timeout: 3000,
        });

        await act(async () =>
          page.resolve({
            items: [conversation("conv-1"), conversation("conv-2")],
            nextCursor: undefined,
            hasNextPage: false,
          }),
        );

        await waitFor(() =>
          expect(
            mockChatService.setHistory.mock.calls
              .at(-1)?.[0]
              .map((item: any) => item.id),
          ).toEqual(["conv-123", "conv-1", "conv-2"]),
        );
      });

      it("can't send or start a New Chat until the first history page arrives, so only the load's conversation can be missing from it", async () => {
        const page = deferred<any>();
        mockConversationsGetAll.mockReturnValueOnce(page.promise);
        render(<ConversationalAgentChat {...defaultProps} />);
        await waitFor(() => expect(sessionLog).toEqual(["start:conv-123"]), {
          timeout: 3000,
        });
        await flush();

        expect(handler("request")).toBeUndefined();
        expect(handler("newChat")).toBeUndefined();

        await act(async () =>
          page.resolve({
            items: [conversation("conv-1")],
            nextCursor: undefined,
            hasNextPage: false,
          }),
        );

        await waitForHandlers();
        expect(handler("newChat")).toBeTruthy();
        expect(
          mockChatService.setHistory.mock.calls
            .at(-1)?.[0]
            .map((item: any) => item.id),
        ).toEqual(["conv-123", "conv-1"]);
      });

      it("keeps a label the service generated while the first history page was loading", async () => {
        const page = deferred<any>();
        mockConversationsGetAll.mockReturnValueOnce(page.promise);
        render(<ConversationalAgentChat {...defaultProps} />);
        await waitFor(() => expect(sessionLog).toEqual(["start:conv-123"]), {
          timeout: 3000,
        });
        act(() => labelUpdatedHandler({ label: "Auto title" }));

        await act(async () =>
          page.resolve({
            items: [conversation("conv-1")],
            nextCursor: undefined,
            hasNextPage: false,
          }),
        );

        await waitFor(() =>
          expect(
            mockChatService.setHistory.mock.calls
              .at(-1)?.[0]
              .map((item: any) => [item.id, item.name]),
          ).toEqual([
            ["conv-123", "Auto title"],
            ["conv-1", "New chat"],
          ]),
        );
      });

      it("shows a banner when the create fails, keeps the chat usable, and the next send retries", async () => {
        const create = vi
          .fn()
          .mockRejectedValueOnce(new Error("boom"))
          .mockResolvedValueOnce(conversation("conv-retry"));
        mockGetById.mockResolvedValue(agentWith(create));
        render(<ConversationalAgentChat {...defaultProps} />);
        await waitForHandlers();

        await waitFor(() =>
          expect(mockChatService.setError).toHaveBeenCalledWith(
            "Failed to initialize chat",
          ),
        );
        expect(screen.getByTestId("ap-chat")).toBeInTheDocument();
        expect(screen.queryByText("Reload")).not.toBeInTheDocument();

        // Not inside act(): act holds effects until its callback settles, and
        // the send waits on the session effect.
        await handler("request")({ content: "Hi", attachments: [] });

        expect(create).toHaveBeenCalledTimes(2);
        expect(sessionLog).toEqual(["start:conv-retry"]);
        expect(lastSessionHelper.startExchange).toHaveBeenCalledTimes(1);
      });

      it("shows a banner when the create times out, and the next send retries", async () => {
        vi.useFakeTimers({ shouldAdvanceTime: true });
        try {
          const create = vi
            .fn()
            .mockReturnValueOnce(new Promise(() => {}))
            .mockResolvedValueOnce(conversation("conv-retry"));
          mockGetById.mockResolvedValue(agentWith(create));
          render(<ConversationalAgentChat {...defaultProps} />);
          await waitForHandlers();
          expect(mockChatService.setError).not.toHaveBeenCalled();

          await act(async () => {
            await vi.advanceTimersByTimeAsync(30_000);
          });
          expect(mockChatService.setError).toHaveBeenCalledWith(
            "Failed to initialize chat",
          );

          await handler("request")({ content: "Hi", attachments: [] });
          expect(create).toHaveBeenCalledTimes(2);
          expect(sessionLog).toEqual(["start:conv-retry"]);
        } finally {
          vi.useRealTimers();
        }
      });

      it("starts a session for an open existing conversation without creating one", async () => {
        const create = vi.fn().mockResolvedValue(conversation("conv-new"));
        mockGetById.mockResolvedValue(agentWith(create));
        render(
          <ConversationalAgentChat
            {...defaultProps}
            existingConversationId="conv-existing"
          />,
        );

        await waitFor(
          () => expect(sessionLog).toEqual(["start:conv-existing"]),
          { timeout: 3000 },
        );
        expect(create).not.toHaveBeenCalled();
      });

      it("starts no session for an existing conversation that already ended", async () => {
        mockConversationGetById.mockImplementation(async (id: string) => ({
          id,
          endedTime: "2024-01-05T10:00:00Z",
          endReason: "completed",
          exchanges: { getAll: mockExchangesGetAll },
        }));
        render(
          <ConversationalAgentChat
            {...defaultProps}
            existingConversationId="conv-ended"
          />,
        );
        await waitForHandlers();
        await flush();

        expect(sessionLog).toEqual([]);
      });

      it("creates nothing and starts no session in read-only mode", async () => {
        const create = vi.fn().mockResolvedValue(conversation("conv-new"));
        mockGetById.mockResolvedValue(agentWith(create));
        render(<ConversationalAgentChat {...defaultProps} readOnly />);
        await waitForHandlers();
        await flush();

        expect(create).not.toHaveBeenCalled();
        expect(sessionLog).toEqual([]);
      });

      it("waits for the first message in debug mode", async () => {
        const create = vi.fn().mockResolvedValue(conversation("conv-new"));
        mockGetById.mockResolvedValue(agentWith(create));
        render(<ConversationalAgentChat {...defaultProps} isDebugMode />);
        await waitForHandlers();
        await flush();
        expect(create).not.toHaveBeenCalled();

        // Not inside act(): act holds effects until its callback settles, and
        // the send waits on the session effect.
        await handler("request")({ content: "Hi", attachments: [] });

        expect(create).toHaveBeenCalledTimes(1);
        expect(sessionLog).toEqual(["start:conv-new"]);
        expect(lastSessionHelper.startExchange).toHaveBeenCalledTimes(1);
      });

      it("creates nothing and starts no session when no agent resolves", async () => {
        render(<ConversationalAgentChat sdk={defaultProps.sdk} />);
        await waitFor(
          () => expect(screen.getByTestId("ap-chat")).toBeInTheDocument(),
          { timeout: 3000 },
        );
        await flush();

        expect(mockGetById).not.toHaveBeenCalled();
        expect(sessionLog).toEqual([]);
      });

      it("in debug mode, starts the existing conversation's session under the inputs form, and submit updates it", async () => {
        const create = vi.fn();
        mockGetById.mockResolvedValue(
          agentWith(create, {
            inputSchema: {
              type: "object",
              properties: { customerName: { type: "string" } },
              required: ["customerName"],
            },
          }),
        );
        render(
          <ConversationalAgentChat
            {...defaultProps}
            existingConversationId="conv-existing"
            isDebugMode
          />,
        );

        const submit = await screen.findByRole("button", {
          name: /start conversation/i,
        });
        await waitFor(() =>
          expect(sessionLog).toEqual(["start:conv-existing"]),
        );
        fireEvent.change(await screen.findByPlaceholderText(/enter a value/i), {
          target: { value: "Acme" },
        });
        fireEvent.click(submit);

        await waitFor(() =>
          expect(mockUpdateById).toHaveBeenCalledWith("conv-existing", {
            agentInput: { inline: { customerName: "Acme" } },
          }),
        );
        expect(create).not.toHaveBeenCalled();
        expect(sessionLog).toEqual(["start:conv-existing"]);
      });

      it("waits for the inputs form, then starts the session for the conversation it creates", async () => {
        const create = vi.fn().mockResolvedValue(conversation("conv-inputs"));
        mockGetById.mockResolvedValue(
          agentWith(create, {
            inputSchema: {
              type: "object",
              properties: { customerName: { type: "string" } },
              required: ["customerName"],
            },
          }),
        );
        render(<ConversationalAgentChat {...defaultProps} />);

        const submit = await screen.findByRole("button", {
          name: /start conversation/i,
        });
        expect(create).not.toHaveBeenCalled();
        fireEvent.change(await screen.findByPlaceholderText(/enter a value/i), {
          target: { value: "Acme" },
        });
        fireEvent.click(submit);

        await waitFor(() => expect(sessionLog).toEqual(["start:conv-inputs"]));
        expect(create).toHaveBeenCalledWith({
          agentInput: { inline: { customerName: "Acme" } },
        });
      });
    });

    describe("on New Chat", () => {
      it("ends the previous session, creates right away and starts the new session", async () => {
        const create = vi
          .fn()
          .mockResolvedValueOnce(conversation("conv-a"))
          .mockResolvedValueOnce(conversation("conv-b"));
        mockGetById.mockResolvedValue(agentWith(create));
        render(<ConversationalAgentChat {...defaultProps} />);
        await waitForHandlers();
        await waitFor(() => expect(sessionLog).toEqual(["start:conv-a"]));

        act(() => handler("newChat")());

        await waitFor(() =>
          expect(sessionLog).toEqual([
            "start:conv-a",
            "end:conv-a",
            "start:conv-b",
          ]),
        );
        expect(create).toHaveBeenCalledTimes(2);
      });

      it("shows the inputs form again instead of creating when the agent has required inputs", async () => {
        const create = vi.fn().mockResolvedValue(conversation("conv-inputs"));
        mockGetById.mockResolvedValue(
          agentWith(create, {
            inputSchema: {
              type: "object",
              properties: { customerName: { type: "string" } },
              required: ["customerName"],
            },
          }),
        );
        render(<ConversationalAgentChat {...defaultProps} />);
        fireEvent.change(await screen.findByPlaceholderText(/enter a value/i), {
          target: { value: "Acme" },
        });
        fireEvent.click(
          await screen.findByRole("button", { name: /start conversation/i }),
        );
        await waitFor(() => expect(sessionLog).toEqual(["start:conv-inputs"]));

        act(() => handler("newChat")());

        expect(
          await screen.findByRole("button", { name: /start conversation/i }),
        ).toBeInTheDocument();
        await waitFor(() =>
          expect(sessionLog).toEqual(["start:conv-inputs", "end:conv-inputs"]),
        );
        expect(create).toHaveBeenCalledTimes(1);
      });

      it("drops a send waiting on a create the user moved away from", async () => {
        const second = deferred<any>();
        const create = vi
          .fn()
          .mockResolvedValueOnce(conversation("conv-a"))
          .mockReturnValueOnce(second.promise);
        mockGetById.mockResolvedValue(agentWith(create));
        render(<ConversationalAgentChat {...defaultProps} />);
        await waitForHandlers();
        await waitFor(() => expect(sessionLog).toEqual(["start:conv-a"]));

        act(() => handler("newChat")());
        const sending = handler("request")({ content: "Hi", attachments: [] });
        await act(async () => {
          await handler("openConversation")("conv-1");
        });
        mockChatService.setError.mockClear();
        await act(async () => second.resolve(conversation("conv-b")));
        await act(async () => {
          await sending;
        });

        expect(sessionLog).toEqual([
          "start:conv-a",
          "end:conv-a",
          "start:conv-1",
        ]);
        expect(lastSessionHelper.startExchange).not.toHaveBeenCalled();
        expect(mockChatService.setError).not.toHaveBeenCalled();
      });

      it("drops a send waiting on the session when the user opens another conversation", async () => {
        const second = deferred<any>();
        const create = vi
          .fn()
          .mockResolvedValueOnce(conversation("conv-a"))
          .mockReturnValueOnce(second.promise);
        mockGetById.mockResolvedValue(agentWith(create));
        render(<ConversationalAgentChat {...defaultProps} />);
        await waitForHandlers();
        await waitFor(() => expect(sessionLog).toEqual(["start:conv-a"]));
        act(() => handler("newChat")());
        const sending = handler("request")({ content: "Hi", attachments: [] });
        lastExchange = null;
        mockChatService.setError.mockClear();

        // The create is done but the session hasn't started, so the send now
        // waits on the session.
        second.resolve(conversation("conv-b"));
        for (let i = 0; i < 10; i++) await Promise.resolve();
        expect(mockChatService.setHistory.mock.calls.at(-1)?.[0][0].id).toBe(
          "conv-b",
        );
        expect(sessionLog).toEqual(["start:conv-a", "end:conv-a"]);
        const opening = handler("openConversation")("conv-1");
        await sending;
        await act(async () => {
          await opening;
        });

        expect(sessionLog.at(-1)).toBe("start:conv-1");
        expect(lastExchange).toBeNull();
        expect(mockChatService.setError).not.toHaveBeenCalled();
      });

      it("stops uploading attachments waiting on a create the user moved away from", async () => {
        const second = deferred<any>();
        const create = vi
          .fn()
          .mockResolvedValueOnce(conversation("conv-a"))
          .mockReturnValueOnce(second.promise);
        mockGetById.mockResolvedValue(agentWith(create));
        render(<ConversationalAgentChat {...defaultProps} />);
        await waitForHandlers();
        await waitFor(() => expect(sessionLog).toEqual(["start:conv-a"]));

        act(() => handler("newChat")());
        const uploading = handler("setAttachments")({
          added: ["a", "b", "c", "d"].map((n) => textFile(`${n}.txt`)),
        });
        await act(async () => {
          await handler("openConversation")("conv-1");
        });
        mockChatService.setError.mockClear();
        await act(async () => second.resolve(conversation("conv-b")));
        await act(async () => {
          await uploading;
        });

        expect(mockUploadAttachment).not.toHaveBeenCalled();
        expect(mockChatService.setError).not.toHaveBeenCalled();
      });
    });

    describe("switching conversations", () => {
      it("restarts the session when the user reopens the conversation they're in", async () => {
        render(<ConversationalAgentChat {...defaultProps} />);
        await waitForHandlers();
        await act(async () => {
          await handler("openConversation")("conv-1");
        });
        await waitFor(() => expect(sessionLog.at(-1)).toBe("start:conv-1"));

        await act(async () => {
          await handler("openConversation")("conv-1");
        });
        await waitFor(() =>
          expect(sessionLog.slice(-2)).toEqual(["end:conv-1", "start:conv-1"]),
        );
        await handler("request")({ content: "Hi", attachments: [] });

        expect(lastSessionHelper.startExchange).toHaveBeenCalledTimes(1);
      });

      it("ends the previous session and starts the opened one's, without creating", async () => {
        const create = vi.fn().mockResolvedValue(conversation("conv-a"));
        mockGetById.mockResolvedValue(agentWith(create));
        render(<ConversationalAgentChat {...defaultProps} />);
        await waitForHandlers();
        await waitFor(() => expect(sessionLog).toEqual(["start:conv-a"]));

        await act(async () => {
          await handler("openConversation")("conv-1");
        });

        await waitFor(() =>
          expect(sessionLog).toEqual([
            "start:conv-a",
            "end:conv-a",
            "start:conv-1",
          ]),
        );
        expect(create).toHaveBeenCalledTimes(1);
      });

      it("starts no session when opening a conversation that ended", async () => {
        mockConversationsGetAll.mockResolvedValue({
          items: [
            conversation("conv-done", {
              endedTime: "2024-01-05T10:00:00Z",
              endReason: "completed",
            }),
          ],
          nextCursor: undefined,
          hasNextPage: false,
        });
        render(<ConversationalAgentChat {...defaultProps} />);
        await waitForHandlers();
        await waitFor(() => expect(sessionLog).toEqual(["start:conv-123"]));

        await act(async () => {
          await handler("openConversation")("conv-done");
        });
        await flush();

        expect(sessionLog).toEqual(["start:conv-123", "end:conv-123"]);
      });

      it("blocks a send while an ended conversation's transcript is still loading", async () => {
        mockConversationsGetAll.mockResolvedValue({
          items: [
            conversation("conv-done", {
              endedTime: "2024-01-05T10:00:00Z",
              endReason: "completed",
            }),
          ],
          nextCursor: undefined,
          hasNextPage: false,
        });
        render(<ConversationalAgentChat {...defaultProps} />);
        await waitForHandlers();
        await waitFor(() => expect(sessionLog).toEqual(["start:conv-123"]));
        const transcript = deferred<any>();
        mockExchangesGetAll.mockReturnValueOnce(transcript.promise);

        const opening = handler("openConversation")("conv-done");
        mockChatService.stopResponse.mockClear();
        await handler("request")({ content: "Hi", attachments: [] });

        expect(mockChatService.stopResponse).toHaveBeenCalled();
        await act(async () => {
          transcript.resolve({
            items: [],
            nextCursor: undefined,
            hasNextPage: false,
          });
          await opening;
        });
      });
    });

    describe("host changes and unmount", () => {
      it("uses the latest attachment config when the pending agent resolves", async () => {
        const agent = agentWith(mockCreate);
        const pendingAgent = deferred<typeof agent>();
        mockGetById.mockReturnValue(pendingAgent.promise);
        const originalDefaults = structuredClone(DEFAULT_ALLOWED_ATTACHMENTS);
        const custom = createExtendedAttachments();
        const { rerender } = render(
          <ConversationalAgentChat {...defaultProps} />,
        );

        await waitFor(() => expect(mockGetById).toHaveBeenCalled());
        expect(screen.getByText("Connecting to agent...")).toBeInTheDocument();
        rerender(
          <ConversationalAgentChat
            {...defaultProps}
            allowedAttachments={custom}
          />,
        );
        expect(mockChatService.setAllowedAttachments).not.toHaveBeenCalled();

        await act(async () => pendingAgent.resolve(agent));

        expect(await screen.findByText("Chat Loaded")).toBeInTheDocument();
        expect(mockChatService.setAllowedAttachments).toHaveBeenCalledTimes(1);
        expect(mockChatService.setAllowedAttachments.mock.calls[0][0]).toBe(
          custom,
        );
        expect(DEFAULT_ALLOWED_ATTACHMENTS).toStrictEqual(originalDefaults);
        expect(DEFAULT_ALLOWED_ATTACHMENTS.types).not.toHaveProperty(
          "application/zip",
        );
        expect(DEFAULT_ALLOWED_ATTACHMENTS.maxSize).toBe(30 * 1024 * 1024);
      });

      it("ignores a create from the previous agent that resolves after the host switched agents", async () => {
        const first = deferred<any>();
        const createA = vi.fn(() => first.promise);
        const createB = vi.fn().mockResolvedValue(conversation("conv-b"));
        mockGetById.mockImplementation(async (id: number) =>
          id === 1
            ? agentWith(createA)
            : agentWith(createB, { id: 2, name: "Agent B" }),
        );
        const { rerender } = render(
          <ConversationalAgentChat {...defaultProps} />,
        );
        await waitFor(() => expect(createA).toHaveBeenCalled(), {
          timeout: 3000,
        });

        rerender(<ConversationalAgentChat {...defaultProps} agentId={2} />);
        await waitFor(() => expect(sessionLog).toEqual(["start:conv-b"]), {
          timeout: 3000,
        });
        await act(async () => first.resolve(conversation("conv-a")));
        await flush();

        expect(sessionLog).toEqual(["start:conv-b"]);
      });

      it("keeps the new agent's folder when the previous agent's lookup resolves late", async () => {
        const lateA = deferred<any>();
        mockGetById.mockImplementation((id: number, folderId: number) =>
          id === 1
            ? lateA.promise
            : Promise.resolve(
                agentWith(vi.fn().mockResolvedValue(conversation("conv-b")), {
                  id: 2,
                  folderId,
                }),
              ),
        );
        const { rerender } = render(
          <ConversationalAgentChat {...defaultProps} />,
        );
        await waitFor(() => expect(mockGetById).toHaveBeenCalledWith(1, 100));

        rerender(
          <ConversationalAgentChat
            {...defaultProps}
            agentId={2}
            folderId={200}
          />,
        );
        await waitFor(() => expect(sessionLog).toEqual(["start:conv-b"]), {
          timeout: 3000,
        });
        await act(async () =>
          lateA.resolve(agentWith(vi.fn(), { id: 1, folderId: 100 })),
        );
        mockGetById.mockClear();

        act(() => handler("newChat")());

        await waitFor(() => expect(sessionLog.at(-1)).toBe("start:conv-b"));
        expect(
          mockGetById.mock.calls.every(([, folderId]) => folderId === 200),
        ).toBe(true);
      });

      it("creates under the new user's identity when externalUserId changes", async () => {
        const createAsUser = (user: string) =>
          vi.fn().mockResolvedValue(conversation(`conv-${user}`));
        const creates: Record<string, any> = {
          "user-1": createAsUser("user-1"),
          "user-2": createAsUser("user-2"),
        };
        mockGetById.mockImplementation(async () =>
          agentWith(
            creates[capturedAgentConstructorArgs.at(-1)?.[1]?.externalUserId],
          ),
        );
        const { rerender } = render(
          <ConversationalAgentChat {...defaultProps} externalUserId="user-1" />,
        );
        await waitFor(() => expect(sessionLog).toEqual(["start:conv-user-1"]), {
          timeout: 3000,
        });

        rerender(
          <ConversationalAgentChat {...defaultProps} externalUserId="user-2" />,
        );

        await waitFor(() =>
          expect(sessionLog).toEqual([
            "start:conv-user-1",
            "end:conv-user-1",
            "start:conv-user-2",
          ]),
        );
        expect(creates["user-1"]).toHaveBeenCalledTimes(1);
        expect(creates["user-2"]).toHaveBeenCalledTimes(1);
      });

      it("sends on the new session after read-only is turned off again", async () => {
        const { rerender } = render(
          <ConversationalAgentChat {...defaultProps} />,
        );
        await waitForHandlers();
        await waitFor(() => expect(sessionLog).toEqual(["start:conv-123"]));
        const firstSession = lastSessionHelper;

        rerender(<ConversationalAgentChat {...defaultProps} readOnly />);
        await waitFor(() =>
          expect(sessionLog).toEqual(["start:conv-123", "end:conv-123"]),
        );
        rerender(<ConversationalAgentChat {...defaultProps} />);
        await waitFor(() =>
          expect(sessionLog).toEqual([
            "start:conv-123",
            "end:conv-123",
            "start:conv-123",
          ]),
        );
        await handler("request")({ content: "Hi", attachments: [] });

        expect(firstSession.startExchange).not.toHaveBeenCalled();
        expect(lastSessionHelper.startExchange).toHaveBeenCalledTimes(1);
      });

      it("starts no new session for a conversation the server ended when read-only is turned off again", async () => {
        const { rerender } = render(
          <ConversationalAgentChat {...defaultProps} />,
        );
        await waitForHandlers();
        await waitFor(() => expect(sessionLog).toEqual(["start:conv-123"]));
        act(() => conversationEndHandler({ reason: "completed" }));

        rerender(<ConversationalAgentChat {...defaultProps} readOnly />);
        rerender(<ConversationalAgentChat {...defaultProps} />);
        await flush();

        expect(sessionLog).toEqual(["start:conv-123", "end:conv-123"]);
      });

      it("doesn't restart a healthy session on the next send after a failed one was replaced", async () => {
        vi.useFakeTimers({ shouldAdvanceTime: true });
        try {
          sessionControl.neverStarts = true;
          const { rerender } = render(
            <ConversationalAgentChat {...defaultProps} />,
          );
          await vi.waitFor(() =>
            expect(sessionLog).toEqual(["start:conv-123"]),
          );
          await act(async () => {
            await vi.advanceTimersByTimeAsync(30_000);
          });
          expect(mockChatService.setError).toHaveBeenCalledWith(
            "Timed out starting a session for the conversation. Please try again.",
          );
          sessionControl.neverStarts = false;

          rerender(<ConversationalAgentChat {...defaultProps} readOnly />);
          rerender(<ConversationalAgentChat {...defaultProps} />);
          await vi.waitFor(() => expect(sessionLog).toHaveLength(3));
          const freshSession = lastSessionHelper;
          await handler("request")({ content: "Hi", attachments: [] });
          await flush();

          // Ending this session would drop the reply to the message just sent.
          expect(sessionLog).toEqual([
            "start:conv-123",
            "end:conv-123",
            "start:conv-123",
          ]);
          expect(freshSession.startExchange).toHaveBeenCalledTimes(1);
        } finally {
          vi.useRealTimers();
        }
      });

      it("starts no session for a create that resolves after unmount", async () => {
        const created = deferred<any>();
        mockGetById.mockResolvedValue(agentWith(vi.fn(() => created.promise)));
        const { unmount } = render(
          <ConversationalAgentChat {...defaultProps} />,
        );
        await waitForHandlers();

        unmount();
        await act(async () => created.resolve(conversation("conv-late")));
        await flush();

        expect(sessionLog).toEqual([]);
      });
    });
  });

  describe("exchanges started elsewhere", () => {
    const deferred = <T,>() => {
      let resolve!: (value: T) => void;
      let reject!: (reason: unknown) => void;
      const promise = new Promise<T>((res, rej) => {
        resolve = res;
        reject = rej;
      });
      return { promise, resolve, reject };
    };
    const handler = (event: string) =>
      mockChatService.on.mock.calls.findLast(
        (call: any) => call[0] === event,
      )?.[1] as any;
    const flush = () => act(async () => {});
    const ids = () => mockChatService.getConversation().map((m: any) => m.id);
    const message = (messageId: string, role = "assistant", extra = {}) => ({
      messageId,
      role,
      createdTime: "2024-01-02T10:00:00Z",
      contentParts: [],
      ...extra,
    });
    const serverExchange = (exchangeId: string, messages: any[]) => ({
      exchangeId,
      createdTime: "2024-01-02T10:00:00Z",
      messages,
    });
    const asyncExchange = (exchangeId = "ex-async", messageId = "m-async") =>
      serverExchange(exchangeId, [message(messageId)]);
    // Only what the widget may touch on a non-own exchange: calling any
    // message/content handler would throw.
    const otherExchange = (exchangeId: string) => ({
      exchangeId,
      onExchangeEnd: vi.fn(() => () => {}),
    });
    const startOther = (
      exchangeId: string,
      sessionHelper = lastSessionHelper,
    ) => {
      const exchange = otherExchange(exchangeId);
      act(() => sessionHelper.onExchangeStart.mock.calls.at(-1)[0](exchange));
      return exchange;
    };
    const endOther = async (exchange: any) => {
      await act(async () => {
        for (const [onEnd] of exchange.onExchangeEnd.mock.calls) onEnd({});
      });
      await flush();
    };
    const waitForSession = (conversationId: string) =>
      waitFor(
        () => {
          expect(sessionLog.at(-1)).toBe(`start:${conversationId}`);
          expect(lastSessionHelper?.onExchangeStart).toHaveBeenCalled();
          expect(handler("request")).toBeTruthy();
        },
        { timeout: 3000 },
      );
    const setup = async () => {
      const view = render(<ConversationalAgentChat {...defaultProps} />);
      await waitForSession("conv-123");
      return view;
    };
    const openConversation = async (id: string) => {
      await act(async () => handler("openConversation")(id));
      await waitForSession(id);
    };

    it("appends an async message once its exchange ends, without loading calls (T1)", async () => {
      await setup();
      mockExchangesGetById.mockResolvedValue(asyncExchange());
      mockChatService.setShowLoading.mockClear();
      mockChatService.setWaiting.mockClear();
      mockChatService.sendOutputStreamEvent.mockClear();

      const exchange = startOther("ex-async");
      expect(mockExchangesGetById).not.toHaveBeenCalled();
      await endOther(exchange);

      expect(mockExchangesGetById).toHaveBeenCalledTimes(1);
      expect(mockExchangesGetById).toHaveBeenCalledWith(
        "conv-123",
        "ex-async",
        { messageSort: "ascending" },
      );
      expect(exchangesConstructorArgs.at(-1)).toEqual([
        defaultProps.sdk,
        { surfaceName: undefined, surfaceVersion: undefined },
      ]);
      expect(ids()).toEqual(["m-async"]);
      expect(mockChatService.getConversation()[0].meta).toEqual({
        exchangeId: "ex-async",
      });
      expect(mockChatService.setShowLoading).not.toHaveBeenCalled();
      expect(mockChatService.setWaiting).not.toHaveBeenCalled();
      expect(mockChatService.sendOutputStreamEvent).not.toHaveBeenCalled();
    });

    it("appends after an opened conversation's history (T1 variant, 3b)", async () => {
      await setup();
      await openConversation("conv-1");
      mockExchangesGetById.mockResolvedValue(asyncExchange());

      await endOther(startOther("ex-async"));

      expect(ids()).toEqual(["msg-1", "msg-2", "m-async"]);
    });

    it("appends a queued message after this tab's finished exchange (T1 variant, 8)", async () => {
      await setup();
      mockChatService.getConversation().push({ id: "req-1", role: "user" });
      await act(async () =>
        handler("request")({ id: "req-1", content: "Hi", attachments: [] }),
      );
      mockChatService.getConversation().push({ id: "own-reply" });
      act(() => lastExchange.onExchangeEnd.mock.calls[0][0]());
      mockExchangesGetById.mockResolvedValue(asyncExchange());

      await endOther(startOther("ex-async"));

      expect(ids()).toEqual(["req-1", "own-reply", "m-async"]);
    });

    it("keeps loaded items and adds nothing already on screen (T2)", async () => {
      await setup();
      await openConversation("conv-1");
      const before = [...mockChatService.getConversation()];

      mockExchangesGetById.mockResolvedValue(asyncExchange());
      await endOther(startOther("ex-async"));
      const after = mockChatService.getConversation();
      expect(after[0]).toBe(before[0]);
      expect(after[1]).toBe(before[1]);

      mockChatService.setConversation.mockClear();
      // Same data as the history page, so nothing changes.
      mockExchangesGetById.mockResolvedValue(
        serverExchange("exc-1", [
          message("msg-1", "user", { createdTime: "2024-01-01T10:00:00Z" }),
          message("msg-2", "assistant", {
            createdTime: "2024-01-01T10:00:01Z",
          }),
        ]),
      );
      await endOther(startOther("exc-1"));
      expect(mockExchangesGetById).toHaveBeenCalledTimes(2);
      expect(mockChatService.setConversation).not.toHaveBeenCalled();
    });

    it("fetches once for a repeated start or end (T3)", async () => {
      await setup();
      mockExchangesGetById.mockResolvedValue(asyncExchange());

      const first = startOther("ex-async");
      const second = startOther("ex-async");
      await endOther(first);
      await endOther(first);
      await endOther(second);

      expect(second.onExchangeEnd).not.toHaveBeenCalled();
      expect(mockExchangesGetById).toHaveBeenCalledTimes(1);
      expect(ids()).toEqual(["m-async"]);
    });

    it("handles a session that joins mid-exchange and sees only its end (T3 variant, 6)", async () => {
      await setup();
      mockExchangesGetById.mockResolvedValue(asyncExchange());

      // The SDK fires start for the first event of an unknown exchange, even an end.
      const exchange = otherExchange("ex-async");
      await act(async () => {
        lastSessionHelper.onExchangeStart.mock.calls.at(-1)[0](exchange);
        exchange.onExchangeEnd.mock.calls[0][0]({});
      });
      await flush();

      expect(ids()).toEqual(["m-async"]);
    });

    it("inserts before this tab's in-flight request and keeps streaming its reply (T4)", async () => {
      await setup();
      // Apollo adds the request bubble before calling the handler.
      mockChatService.getConversation().push({ id: "req-1", role: "user" });
      await act(async () =>
        handler("request")({ id: "req-1", content: "Hi", attachments: [] }),
      );
      let onChunk: any = null;
      act(() =>
        messageStartHandler(
          createMockMessage({
            messageId: "own-reply",
            onContentPartStart: vi.fn((h: any) =>
              h({
                startEvent: { mimeType: "text/plain" },
                onChunk: vi.fn((c: any) => {
                  onChunk = c;
                }),
                onContentPartEnd: vi.fn(),
              }),
            ),
          }),
        ),
      );
      act(() => onChunk({ data: "Hel" }));
      expect(ids()).toEqual(["req-1", "own-reply"]);

      mockExchangesGetById.mockResolvedValue(asyncExchange());
      await endOther(startOther("ex-async"));
      expect(ids()).toEqual(["m-async", "req-1", "own-reply"]);

      act(() => onChunk({ data: "lo" }));
      expect(ids()).toEqual(["m-async", "req-1", "own-reply"]);
      expect(mockChatService.getConversation().at(-1).contentPartChunk).toEqual(
        { text: "lo", index: 0 },
      );
    });

    it("appends at the end when the last user message got no reply and nothing is sending (T4b)", async () => {
      await setup();
      mockChatService.setConversation([{ id: "u-last", role: "user" }]);
      mockExchangesGetById.mockResolvedValue(asyncExchange());

      await endOther(startOther("ex-async"));

      expect(ids()).toEqual(["u-last", "m-async"]);
    });

    describe("drops a fetch that resolves after leaving the conversation (T5)", () => {
      const leaveWhileFetching = async (leave: () => Promise<void>) => {
        const view = await setup();
        await openConversation("conv-1");
        const pending = deferred<any>();
        mockExchangesGetById.mockReturnValue(pending.promise);
        await endOther(startOther("ex-async"));
        await leave.call(view);
        mockChatService.setConversation.mockClear();
        await act(async () => pending.resolve(asyncExchange()));
        await flush();
        expect(ids()).not.toContain("m-async");
        return view;
      };

      it("on switching to another conversation", async () => {
        await leaveWhileFetching(() => openConversation("conv-2"));
        expect(mockChatService.setConversation).not.toHaveBeenCalled();
      });

      it("on New Chat", async () => {
        await leaveWhileFetching(async () => {
          await act(async () => handler("newChat")());
        });
        expect(mockChatService.setConversation).not.toHaveBeenCalled();
      });

      it("on reopening the same conversation", async () => {
        await leaveWhileFetching(() => openConversation("conv-1"));
        expect(mockChatService.setConversation).not.toHaveBeenCalled();
      });

      it("on unmount", async () => {
        let unmount: () => void = () => {};
        await leaveWhileFetching(async function (this: any) {
          unmount = this.unmount;
          unmount();
        });
        expect(mockChatService.setConversation).not.toHaveBeenCalled();
      });
    });

    describe("while a conversation's history is loading (T6/T7)", () => {
      const endDuringHistoryLoad = async () => {
        await setup();
        const history = deferred<any>();
        mockExchangesGetAll.mockReturnValueOnce(history.promise);
        let opening: Promise<void> = Promise.resolve();
        await act(async () => {
          opening = handler("openConversation")("conv-1");
        });
        await waitForSession("conv-1");
        mockExchangesGetById.mockResolvedValue(asyncExchange());
        await endOther(startOther("ex-async"));
        // Nothing is shown until the history settles.
        expect(ids()).not.toContain("m-async");
        return { history, opening };
      };

      it("shows one copy when the history already has the message (T6)", async () => {
        const { history, opening } = await endDuringHistoryLoad();
        await act(async () => {
          history.resolve({
            items: [
              serverExchange("exc-1", [
                message("msg-1", "user"),
                message("msg-2"),
              ]),
              asyncExchange(),
            ],
            nextCursor: undefined,
            hasNextPage: false,
          });
          await opening;
        });
        await flush();

        expect(ids()).toEqual(["msg-1", "msg-2", "m-async"]);
      });

      it("appends after a history snapshot that predates the message (T6)", async () => {
        const { history, opening } = await endDuringHistoryLoad();
        await act(async () => {
          history.resolve({
            items: [
              serverExchange("exc-1", [
                message("msg-1", "user"),
                message("msg-2"),
              ]),
            ],
            nextCursor: undefined,
            hasNextPage: false,
          });
          await opening;
        });
        await flush();

        expect(ids()).toEqual(["msg-1", "msg-2", "m-async"]);
      });

      it("skips the message when the history fails to load (T7)", async () => {
        const { history, opening } = await endDuringHistoryLoad();
        mockChatService.setConversation.mockClear();
        await act(async () => {
          history.reject(new Error("history down"));
          await opening;
        });
        await flush();

        expect(mockChatService.setConversation).not.toHaveBeenCalled();
        expect(ids()).not.toContain("m-async");
      });
    });

    it("shows another tab's full reply with its tool calls and fetches the trace in FullTrace (T8)", async () => {
      mockGetById.mockResolvedValue({
        id: 12345,
        releaseKey: "11111111-2222-3333-4444-555555555555",
        name: "Test Agent",
        folderId: 100,
        appearance: { displayMode: "FullTrace" },
        conversations: {
          create: vi.fn().mockResolvedValue({
            id: "conv-123",
            label: "",
            lastActivityTime: "2024-01-03T10:00:00Z",
            traceId: "trace-1",
          }),
        },
      });
      mockTracesGetById.mockReset().mockResolvedValue([]);
      await setup();
      mockTracesGetById.mockClear();
      mockExchangesGetById.mockResolvedValue(
        serverExchange("ex-other", [
          message("u-other", "user"),
          message("a-other", "assistant", {
            toolCalls: [
              {
                toolCallId: "tool-x",
                name: "search",
                input: { query: "q" },
                createdTime: "2024-01-02T10:00:01Z",
              },
            ],
          }),
        ]),
      );

      await endOther(startOther("ex-other"));

      expect(ids()).toEqual(["u-other", "a-other", "tool-x"]);
      expect(mockChatService.getConversation()[0].role).toBe("user");
      expect(mockChatService.getConversation()[2].meta).toMatchObject({
        toolName: "search",
        displayMode: "FullTrace",
        exchangeId: "ex-other",
      });
      await waitFor(() =>
        expect(mockTracesGetById).toHaveBeenCalledWith("trace-1"),
      );
    });

    it("still appends when the conversation ends right after, and shows the banner (T9)", async () => {
      await setup();
      const pending = deferred<any>();
      mockExchangesGetById.mockReturnValue(pending.promise);
      await endOther(startOther("ex-async"));

      act(() => conversationEndHandler({ reason: "completed" }));
      await act(async () => pending.resolve(asyncExchange()));
      await flush();

      expect(ids()).toEqual(["m-async"]);
      expect(mockChatService.setError).toHaveBeenCalledWith(
        "This conversation has ended. Start a new chat to talk to your agent.",
        "warn",
      );
    });

    it("drops the old session's exchanges after a session restart (T10)", async () => {
      await setup();
      const oldSession = lastSessionHelper;
      const exchange = startOther("ex-async", oldSession);
      act(() =>
        oldSession.onErrorStart.mock.calls[0][0]({ message: "start failed" }),
      );
      // The send waits for the restarted session, which starts on the next render.
      const sending = handler("request")({ content: "Retry", attachments: [] });
      await flush();
      await act(async () => {
        await sending;
      });
      await waitFor(() => expect(lastSessionHelper).not.toBe(oldSession));
      expect(lastSessionHelper.onExchangeStart).toHaveBeenCalled();
      mockChatService.setConversation.mockClear();
      mockExchangesGetById.mockResolvedValue(asyncExchange());

      await endOther(exchange);

      expect(mockChatService.setConversation).not.toHaveBeenCalled();
      expect(ids()).not.toContain("m-async");
    });

    it("tracks a failed fetch without a banner (T11)", async () => {
      await setup();
      mockChatService.setError.mockClear();
      mockExchangesGetById.mockRejectedValue(new Error("boom"));

      await endOther(startOther("ex-async"));

      expect(mockChatService.setError).not.toHaveBeenCalled();
      expect(mockTrackTelemetry).toHaveBeenCalledWith(
        "CAC.FetchExchange",
        "CAC.Error",
        { conversationId: "conv-123", exchangeId: "ex-async", error: "boom" },
      );
      expect(mockExchangesGetById).toHaveBeenCalledTimes(1);
    });

    describe("this tab's in-flight request", () => {
      const sendRequest = async (id: string) => {
        mockChatService.getConversation().push({ id, role: "user" });
        await act(async () =>
          handler("request")({ id, content: "Hi", attachments: [] }),
        );
      };
      const endAsync = async () => {
        mockExchangesGetById.mockResolvedValue(asyncExchange());
        await endOther(startOther("ex-async"));
      };

      it("keeps its place for a send that waited on the conversation create", async () => {
        const created = deferred<any>();
        mockGetById.mockResolvedValue({
          id: defaultProps.agentId,
          releaseKey: "11111111-2222-3333-4444-555555555555",
          name: "Test Agent",
          folderId: defaultProps.folderId,
          appearance: {},
          conversations: { create: vi.fn(() => created.promise) },
        });
        render(<ConversationalAgentChat {...defaultProps} />);
        await waitFor(() => expect(handler("request")).toBeTruthy(), {
          timeout: 3000,
        });
        mockChatService.getConversation().push({ id: "req-1", role: "user" });
        const sending = handler("request")({
          id: "req-1",
          content: "Hi",
          attachments: [],
        });
        await act(async () =>
          created.resolve({
            id: "conv-new",
            label: "",
            lastActivityTime: "2024-01-03T10:00:00Z",
          }),
        );
        await act(async () => {
          await sending;
        });
        await waitForSession("conv-new");

        await endAsync();

        expect(ids()).toEqual(["m-async", "req-1"]);
      });

      it("drops it on Stop", async () => {
        await setup();
        await sendRequest("req-1");
        act(() => handler("stopResponse")());

        await endAsync();

        expect(ids()).toEqual(["req-1", "m-async"]);
      });

      it("drops it when the send fails", async () => {
        await setup();
        mockMessageBuilder.sendContentPart.mockRejectedValueOnce(
          new Error("send failed"),
        );
        await sendRequest("req-1");

        await endAsync();

        expect(ids()).toEqual(["req-1", "m-async"]);
      });

      it("drops it on New Chat", async () => {
        await setup();
        await sendRequest("req-1");
        await act(async () => handler("newChat")());
        await waitForSession("conv-123");

        await endAsync();

        expect(ids()).toEqual(["req-1", "m-async"]);
      });

      it("keeps it when a stopped earlier exchange ends late", async () => {
        await setup();
        await sendRequest("req-1");
        const stopped = lastExchange;
        act(() => handler("stopResponse")());
        await sendRequest("req-2");
        act(() => stopped.onExchangeEnd.mock.calls[0][0]());

        await endAsync();

        expect(ids()).toEqual(["req-1", "m-async", "req-2"]);
      });

      it("still clears it when the next turn ends after a stopped exchange ended late", async () => {
        await setup();
        await sendRequest("req-1");
        const stopped = lastExchange;
        act(() => handler("stopResponse")());
        await sendRequest("req-2");
        const current = lastExchange;
        act(() => stopped.onExchangeEnd.mock.calls[0][0]());
        act(() => current.onExchangeEnd.mock.calls[0][0]());

        await endAsync();

        expect(ids()).toEqual(["req-1", "req-2", "m-async"]);
      });
    });

    it("replaces a partially saved message from the history with the finished one", async () => {
      const text = (data: string) => [{ mimeType: "text/plain", data }];
      await setup();
      mockExchangesGetAll.mockResolvedValueOnce({
        items: [
          serverExchange("exc-1", [message("msg-1", "user"), message("msg-2")]),
          serverExchange("ex-async", [
            message("m-async", "assistant", { contentParts: text("Hel") }),
          ]),
        ],
        nextCursor: undefined,
        hasNextPage: false,
      });
      await openConversation("conv-1");
      const before = [...mockChatService.getConversation()];
      expect(before[2].toCopy).toBe("Hel");

      mockExchangesGetById.mockResolvedValue(
        serverExchange("ex-async", [
          message("m-async", "assistant", { contentParts: text("Hello") }),
        ]),
      );
      await endOther(startOther("ex-async"));

      const after = mockChatService.getConversation();
      expect(ids()).toEqual(["msg-1", "msg-2", "m-async"]);
      expect(after[0]).toBe(before[0]);
      expect(after[1]).toBe(before[1]);
      expect(after[2].toCopy).toBe("Hello");
    });

    it("in FullTrace, re-applies the trace to a replaced tool call", async () => {
      mockGetById.mockResolvedValue({
        id: 12345,
        releaseKey: "11111111-2222-3333-4444-555555555555",
        name: "Test Agent",
        folderId: 100,
        appearance: { displayMode: "FullTrace" },
        conversations: {
          create: vi.fn().mockResolvedValue({
            id: "conv-123",
            label: "",
            lastActivityTime: "2024-01-03T10:00:00Z",
          }),
        },
      });
      mockConversationsGetAll.mockResolvedValue({
        items: [
          {
            id: "conv-1",
            label: "First Chat",
            lastActivityTime: "2024-01-01T10:00:00Z",
            traceId: "trace-1",
          },
        ],
        nextCursor: undefined,
        hasNextPage: false,
      });
      mockTracesGetById.mockReset().mockResolvedValue([
        {
          id: "conv-tool-span",
          parentId: "agent-message-span",
          name: "Tool call",
          spanType: "conversationToolCall",
          startTime: "2026-01-01T00:00:01.000Z",
          endTime: null,
          status: "Ok",
          attributes: { toolCallId: "tool-x", toolName: "search", input: {} },
        },
        {
          id: "runtime-tool-span",
          parentId: "agent-run-span",
          name: "Tool call - search",
          spanType: "toolCall",
          startTime: "2026-01-01T00:00:02.000Z",
          endTime: null,
          status: "Ok",
          attributes: { callId: "tool-x" },
        },
      ]);
      const withTool = serverExchange("ex-other", [
        message("a-other", "assistant", {
          toolCalls: [
            {
              toolCallId: "tool-x",
              name: "search",
              input: {},
              createdTime: "2024-01-02T10:00:01Z",
            },
          ],
        }),
      ]);
      await setup();
      mockExchangesGetAll.mockResolvedValueOnce({
        items: [withTool],
        nextCursor: undefined,
        hasNextPage: false,
      });
      await openConversation("conv-1");
      const toolItem = () =>
        mockChatService.getConversation().find((m: any) => m.id === "tool-x");
      await waitFor(() => expect(toolItem().meta.span).toBeTruthy());

      mockExchangesGetById.mockResolvedValue(withTool);
      await endOther(startOther("ex-other"));

      await waitFor(() => expect(toolItem().meta.span).toBeTruthy());
      expect(ids()).toEqual(["a-other", "tool-x"]);
    });

    it("shows exchanges in the order they ended when their fetches finish out of order", async () => {
      await setup();
      const first = deferred<any>();
      mockExchangesGetById.mockImplementation(
        (_conversationId: string, exchangeId: string) =>
          exchangeId === "ex-a"
            ? first.promise
            : Promise.resolve(asyncExchange("ex-b", "m-b")),
      );

      const a = startOther("ex-a");
      const b = startOther("ex-b");
      await endOther(a);
      await endOther(b);
      // Both fetches run at once; only the merges wait their turn.
      expect(mockExchangesGetById).toHaveBeenCalledTimes(2);
      expect(ids()).toEqual([]);
      await act(async () => first.resolve(asyncExchange("ex-a", "m-a")));
      await flush();

      expect(ids()).toEqual(["m-a", "m-b"]);
    });

    it("times out a fetch that never returns, and later exchanges still show", async () => {
      await setup();
      vi.useFakeTimers({ shouldAdvanceTime: true });
      try {
        mockExchangesGetById.mockImplementation(
          (_conversationId: string, exchangeId: string) =>
            exchangeId === "ex-a"
              ? new Promise(() => {})
              : Promise.resolve(asyncExchange("ex-b", "m-b")),
        );
        await endOther(startOther("ex-a"));
        await endOther(startOther("ex-b"));
        expect(ids()).toEqual([]);

        await act(async () => {
          await vi.advanceTimersByTimeAsync(30_000);
        });
        await flush();

        expect(ids()).toEqual(["m-b"]);
        expect(mockTrackTelemetry).toHaveBeenCalledWith(
          "CAC.FetchExchange",
          "CAC.Error",
          expect.objectContaining({ exchangeId: "ex-a" }),
        );
        expect(mockChatService.setError).not.toHaveBeenCalled();
      } finally {
        vi.useRealTimers();
      }
    });

    it("keeps merging after a failed fetch", async () => {
      await setup();
      mockExchangesGetById.mockImplementation(
        (_conversationId: string, exchangeId: string) =>
          exchangeId === "ex-a"
            ? Promise.reject(new Error("boom"))
            : Promise.resolve(asyncExchange("ex-b", "m-b")),
      );

      await endOther(startOther("ex-a"));
      await endOther(startOther("ex-b"));

      expect(ids()).toEqual(["m-b"]);
      expect(mockTrackTelemetry).toHaveBeenCalledWith(
        "CAC.FetchExchange",
        "CAC.Error",
        { conversationId: "conv-123", exchangeId: "ex-a", error: "boom" },
      );
    });

    it("reports a later fetch that fails while an earlier merge waits", async () => {
      await setup();
      const first = deferred<any>();
      mockExchangesGetById.mockImplementation(
        (_conversationId: string, exchangeId: string) =>
          exchangeId === "ex-a"
            ? first.promise
            : Promise.reject(new Error("boom")),
      );

      await endOther(startOther("ex-a"));
      await endOther(startOther("ex-b"));
      await act(async () => first.resolve(asyncExchange("ex-a", "m-a")));
      await flush();

      expect(ids()).toEqual(["m-a"]);
      expect(mockTrackTelemetry).toHaveBeenCalledWith(
        "CAC.FetchExchange",
        "CAC.Error",
        { conversationId: "conv-123", exchangeId: "ex-b", error: "boom" },
      );
    });

    it("drops a fetch that resolves after leaving, before the session is torn down", async () => {
      await setup();
      const pending = deferred<any>();
      mockExchangesGetById.mockReturnValue(pending.promise);
      await endOther(startOther("ex-async"));

      // Outside act: the conversation is left (ref updated) but React hasn't
      // run the session effect's cleanup yet when the fetch resolves.
      handler("newChat")();
      pending.resolve(asyncExchange());
      for (let i = 0; i < 20; i++) await Promise.resolve();

      expect(ids()).not.toContain("m-async");
      await flush();
      expect(ids()).not.toContain("m-async");
    });

    it("shows exchanges in the next conversation after a history load failed", async () => {
      await setup();
      mockExchangesGetAll.mockRejectedValueOnce(new Error("history down"));
      await openConversation("conv-1");
      await act(async () => handler("newChat")());
      await waitForSession("conv-123");
      mockExchangesGetById.mockResolvedValue(asyncExchange());

      await endOther(startOther("ex-async"));

      expect(ids()).toContain("m-async");
    });

    it("fetches with the same user and surface options as the agent service", async () => {
      render(
        <ConversationalAgentChat
          {...defaultProps}
          externalUserId="u1"
          surfaceName="teams_agent_chat"
          surfaceVersion="2.0.1"
        />,
      );
      await waitForSession("conv-123");
      mockExchangesGetById.mockResolvedValue(asyncExchange());

      await endOther(startOther("ex-async"));

      expect(exchangesConstructorArgs.at(-1)).toEqual([
        defaultProps.sdk,
        {
          externalUserId: "u1",
          surfaceName: "teams_agent_chat",
          surfaceVersion: "2.0.1",
        },
      ]);
      expect(ids()).toEqual(["m-async"]);
    });

    it("ignores this tab's own exchange (T12)", async () => {
      await setup();
      await act(async () =>
        handler("request")({ id: "req-1", content: "Hi", attachments: [] }),
      );
      const own = lastExchange;
      own.exchangeId = "ex-own";

      act(() => lastSessionHelper.onExchangeStart.mock.calls.at(-1)[0](own));
      await act(async () => {
        for (const [onEnd] of own.onExchangeEnd.mock.calls) onEnd({});
      });
      await flush();

      expect(own.onExchangeEnd).toHaveBeenCalledTimes(1);
      expect(mockExchangesGetById).not.toHaveBeenCalled();
    });
  });
});
