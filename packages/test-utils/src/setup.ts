import "@testing-library/jest-dom/vitest";
import React from "react";
import { loader } from "@monaco-editor/react";
import * as monaco from "monaco-editor";
import dayjs from "@inmanta/web-console-core/dayjs";
import { testClient } from "./Utils/react-query-setup";
import {
  isTestServerListening,
  recordUnmockedRequest,
  stopFallbackServer,
  takeUnmockedRequests,
} from "./Utils/setupTestServer";

import "jest-axe/extend-expect";

// Define mocks using vi.hoisted to ensure they're available during hoisting
const logViewerMock = vi.hoisted(() => ({
  LogViewer: ({ data, toolbar, onScroll, _hasLineNumbers = false, _scrollToRow }) => {
    const handleScroll = (event) => {
      // Use the custom event detail if available, otherwise use default value
      const scrollOffsetToBottom = event?.detail?.scrollOffsetToBottom ?? 100;
      onScroll?.({ scrollOffsetToBottom });
    };

    return React.createElement(
      "div",
      {
        role: "log",
        "data-testid": "log-viewer",
        onScroll: handleScroll,
      },
      toolbar,
      React.createElement("pre", null, data)
    );
  },
  LogViewerSearch: ({ placeholder }) =>
    React.createElement("input", {
      type: "text",
      placeholder: placeholder,
    }),
}));

const codeEditorMock = vi.hoisted(() => ({
  CodeEditor: ({
    code,
    onChange,
    _language,
    height,
    _isReadOnly,
    _isDownloadEnabled,
    _isCopyEnabled,
    _isLanguageLabelVisible,
    customControls,
    _isDarkTheme,
    editorProps: _editorProps,
    options: _options,
    isMinimapVisible: _isMinimapVisible,
    ...props
  }) => {
    return React.createElement(
      "div",
      { "data-testid": "code-editor", style: { height }, ...props },
      React.createElement("pre", { "data-testid": "code-editor-content" }, code),
      customControls &&
        React.createElement(
          "div",
          { "data-testid": "code-editor-custom-controls" },
          customControls
        ),
      onChange &&
        React.createElement("textarea", {
          "data-testid": "code-editor-textarea",
          value: code,
          onChange: (event) => onChange((event.target as HTMLTextAreaElement).value),
          style: { display: "none" },
        })
    );
  },
  CodeEditorControl: ({ onClick, icon, "aria-label": ariaLabel, tooltipProps, ...props }) =>
    React.createElement(
      "button",
      {
        onClick,
        "aria-label": ariaLabel,
        "data-tooltip": tooltipProps?.content,
        ...props,
      },
      icon
    ),
  Language: {
    markdown: "markdown",
    json: "json",
    xml: "xml",
    python: "python",
    yaml: "yaml",
    javascript: "javascript",
    typescript: "typescript",
  },
}));

// Give the Monaco loader the mocked monaco-editor, like the shell's Monaco setup (monaco.ts) gives
// it the bundled copy, so editors load without fetching the loader script from the CDN.
loader.config({ monaco });

// Fix timezone to Europe/Brussels for all tests so date-related assertions are deterministic.
vi.spyOn(dayjs.tz, "guess").mockReturnValue("Europe/Brussels");

// Mock window.matchMedia
Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: vi.fn().mockImplementation((query) => ({
    matches: query === "(prefers-color-scheme: light)",
    media: query,
    onchange: null,
    addListener: vi.fn(), // deprecated
    removeListener: vi.fn(), // deprecated
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
});

// happy-dom's default stylesheet lacks two browser rules: spans get no display instead of inline,
// and [hidden] elements stay displayed. Accessible names and axe checks rely on both.
const userAgentStyles = document.createElement("style");

userAgentStyles.textContent = "span { display: inline; } [hidden] { display: none; }";
document.head.append(userAgentStyles);

// msw intercepts requests below happy-dom's fetch, so this only answers the requests sent while no
// test server listens, such as a query retry after a test file's server closed. Without it, they
// would reach a real server on localhost.
window.happyDOM.settings.fetch.interceptor = {
  beforeAsyncRequest: async ({ request, window }) => {
    if (isTestServerListening() || !request.url.startsWith("http")) {
      return undefined;
    }

    recordUnmockedRequest(`${request.method} ${request.url} (no test server listening)`);

    return window.Response.error();
  },
};

// Runs after the test file's own afterAll, which closes its test server.
afterAll(() => stopFallbackServer());

// Every test starts with an empty cache in the shared query client, like the app on page load.
afterEach(() => testClient.clear());

// A request without a mock fails the test that sent it.
afterEach(() => {
  const unmockedRequests = takeUnmockedRequests();

  if (unmockedRequests.length > 0) {
    throw new Error(
      `Requests that no test server answered: ${unmockedRequests.join(", ")}. Mock them with setupTestServer, and wait for them before the test ends.`
    );
  }
});

// Set window size for tests
Object.defineProperty(window, "innerWidth", {
  writable: true,
  value: 1300,
});

Object.defineProperty(window, "innerHeight", {
  writable: true,
  value: 800,
});

// Set test timeout
vi.setConfig({ testTimeout: 25000 });

// Collect console warnings and errors
const consoleIssues: Array<{ type: "warn" | "error"; message: string }> = [];

// Store original console methods
const originalWarn = console.warn;
const originalError = console.error;

// Helper function to format console args
const formatConsoleArgs = (args: unknown[]) => {
  return args
    .map((arg) => {
      if (typeof arg === "object" && arg !== null) {
        try {
          return JSON.stringify(arg, null, 2);
        } catch (_error) {
          return `[${typeof arg}: Circular or complex object]`;
        }
      }

      return String(arg);
    })
    .join(" ");
};

// Setup console spies
vi.spyOn(console, "warn").mockImplementation((...args) => {
  consoleIssues.push({
    type: "warn",
    message: formatConsoleArgs(args),
  });
  originalWarn.apply(console, args);
});

vi.spyOn(console, "error").mockImplementation((...args) => {
  consoleIssues.push({
    type: "error",
    message: formatConsoleArgs(args),
  });
  originalError.apply(console, args);
});

// Mock @patternfly/react-log-viewer
vi.mock("@patternfly/react-log-viewer", () => logViewerMock);

// Mock @patternfly/react-code-editor
vi.mock("@patternfly/react-code-editor", () => codeEditorMock);

// Mock mermaid
vi.mock("mermaid", () => ({
  default: {
    initialize: vi.fn(),
    render: vi.fn().mockResolvedValue({ svg: "<svg>Mock Mermaid Diagram</svg>" }),
    run: vi.fn().mockResolvedValue(undefined),
    init: vi.fn(),
  },
}));
