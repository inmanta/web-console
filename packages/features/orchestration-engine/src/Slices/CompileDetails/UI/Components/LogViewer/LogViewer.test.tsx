import { render, screen, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { LogViewerComponent, LogViewerData } from "./LogViewer";

const mockLogs: LogViewerData[] = [
  {
    id: "1",
    name: "Log 1",
    data: ["Line 1", "Line 2", "Line 3"],
    duration: "1",
    failed: false,
  },
  {
    id: "2",
    name: "Failed Log",
    data: ["Error line 1", "Error line 2"],
    duration: "20",
    failed: true,
  },
];

describe("LogViewerComponent", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders with initial log data", () => {
    render(<LogViewerComponent logs={mockLogs} />);

    expect(screen.getByRole("button", { name: /Failed Log/i })).toBeInTheDocument();

    const logViewer = screen.getByTestId("log-viewer");
    expect(logViewer).toHaveTextContent("Error line 1");
    expect(logViewer).toHaveTextContent("Error line 2");

    expect(screen.getByText(/Duration: 20 s/)).toBeInTheDocument();
  });

  it("switches between logs when selecting from dropdown", async () => {
    render(<LogViewerComponent logs={mockLogs} />);

    const toggle = screen.getByRole("button", { name: /Failed Log/i });
    await userEvent.click(toggle);

    const option = screen.getByRole("option", { name: /Log 1/i });
    await userEvent.click(option);

    const logViewer = screen.getByTestId("log-viewer");
    expect(logViewer).toHaveTextContent("Line 1");
    expect(logViewer).toHaveTextContent("Line 2");
    expect(logViewer).toHaveTextContent("Line 3");
    expect(screen.getByText(/Duration: 1 s/)).toBeInTheDocument();
  });

  it("shows error icon for failed logs", async () => {
    render(<LogViewerComponent logs={mockLogs} />);

    const toggle = screen.getByRole("button", { name: /Failed Log/i });
    const icon = toggle.querySelector(".pf-v6-c-icon__content.pf-m-danger");
    expect(icon).toBeInTheDocument();

    await userEvent.click(toggle);
    const failedLogOption = screen.getByRole("option", { name: /Failed Log/i });
    const optionIcon = failedLogOption.querySelector(".pf-v6-c-icon__content.pf-m-danger");
    expect(optionIcon).toBeInTheDocument();
  });

  it("toggles auto-scroll when pause/resume button is clicked", async () => {
    render(<LogViewerComponent logs={mockLogs} />);

    const button = screen.getByRole("button", { name: /Pause Autoscroll/i });
    expect(button).toBeInTheDocument();

    await userEvent.click(button);
    expect(screen.getByRole("button", { name: /Resume Autoscroll/i })).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: /Resume Autoscroll/i }));
    expect(screen.getByRole("button", { name: /Pause Autoscroll/i })).toBeInTheDocument();
  });

  it("handles download functionality", async () => {
    // Mocks the blob URL API and the anchor element: happy-dom can't download files.
    const mockUrl = "blob:test";
    global.URL.createObjectURL = vi.fn().mockReturnValue(mockUrl);
    global.URL.revokeObjectURL = vi.fn();

    const mockLink = { click: vi.fn(), href: "", download: "" };
    const originalCreateElement = document.createElement;
    const createElementSpy = vi.spyOn(document, "createElement").mockImplementation((tagName) => {
      if (tagName.toLowerCase() === "a") {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        return mockLink as any;
      }

      return originalCreateElement.call(document, tagName);
    });

    render(<LogViewerComponent logs={mockLogs} />);

    const downloadButton = screen.getByRole("button", { name: /Download current logs/i });
    await userEvent.click(downloadButton);

    expect(global.URL.createObjectURL).toHaveBeenCalledWith(expect.any(Blob));
    expect(mockLink.click).toHaveBeenCalled();
    expect(global.URL.revokeObjectURL).toHaveBeenCalledWith(mockUrl);

    createElementSpy.mockRestore();
  });

  it("handles scroll behavior", async () => {
    render(<LogViewerComponent logs={mockLogs} />);

    const logViewer = screen.getByTestId("log-viewer");

    expect(screen.getByRole("button", { name: /Pause Autoscroll/i })).toBeInTheDocument();

    fireEvent(
      logViewer,
      new CustomEvent("scroll", {
        detail: { scrollOffsetToBottom: 100 },
      })
    );

    await screen.findByRole("button", { name: /Resume Autoscroll/i });

    fireEvent(
      logViewer,
      new CustomEvent("scroll", {
        detail: { scrollOffsetToBottom: 0 },
      })
    );

    await screen.findByRole("button", { name: /Pause Autoscroll/i });
  });
});
