import { screen, fireEvent, waitFor } from "@testing-library/react";
import { HttpResponse, http } from "msw";
import { words } from "@inmanta/web-console-core";
import {
  instanceData,
  serviceModel,
} from "@inmanta/web-console-feature-lsm/Slices/InstanceDetails/Test/mockData";
import { defaultServer } from "@inmanta/web-console-feature-lsm/Slices/InstanceDetails/Test/mockServer";
import { renderWithInstanceDetailsSetup } from "@inmanta/web-console-feature-lsm/Slices/InstanceDetails/Test/testSetup";
import { Service } from "@inmanta/web-console-test-utils";
import { useTheme } from "@inmanta/web-console-ui/Components/DarkmodeOption";
import { MarkdownPreviewer } from "./MarkdownPreviewer";

vi.mock("@inmanta/web-console-ui/Components/DarkmodeOption", () => ({
  useTheme: vi.fn(() => ({ isDark: false, theme: "light", setTheme: vi.fn() })),
}));

// Mocks the CodeEditor: Monaco can't run in happy-dom.
vi.mock("@patternfly/react-code-editor", () => ({
  CodeEditor: ({ code, onChange }: { code: string; onChange: (value: string) => void }) => (
    <div data-testid="code-editor">
      <textarea
        data-testid="code-editor-textarea"
        value={code}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  ),
  Language: {
    markdown: "markdown",
  },
}));

const defaultProps = {
  serviceName: instanceData.service_entity,
  instanceDisplayName: "core1",
  instanceId: instanceData.id,
};

const setup = (props = defaultProps) => {
  return renderWithInstanceDetailsSetup(<MarkdownPreviewer {...props} />);
};

describe("MarkdownPreviewer", () => {
  beforeEach(() => {
    defaultServer.listen();
  });

  afterEach(() => {
    defaultServer.resetHandlers();
    defaultServer.close();
  });

  it("should name the service by its web_title in the page title", async () => {
    defaultServer.use(
      http.get(`/lsm/v1/service_catalog/${instanceData.service_entity}`, () =>
        HttpResponse.json({
          data: { ...serviceModel, entity_annotations: Service.EntityAnnotations.valid },
        })
      )
    );

    setup();

    expect(
      await screen.findByText(
        words("markdownPreviewer.pageTitle")(
          Service.EntityAnnotations.valid.web_title,
          instanceData.service_identity_attribute_value ?? instanceData.id
        )
      )
    ).toBeVisible();
  });

  it("should render successfully with all required props", async () => {
    setup();

    await waitFor(() => {
      expect(
        screen.getByText(`Markdown Preview: ${instanceData.service_entity} - ${instanceData.id}`)
      ).toBeVisible();

      expect(screen.getByText(words("markdownPreviewer.hint.title"))).toBeVisible();
      expect(screen.getByText(words("markdownPreviewer.hint.body"))).toBeVisible();

      expect(screen.getByTestId("code-editor")).toBeVisible();
    });
  });

  it("should close the hint when the close button is clicked", async () => {
    setup();

    await waitFor(() => {
      expect(screen.getByText(words("markdownPreviewer.hint.title"))).toBeVisible();
    });

    const closeButton = screen.getByLabelText("Close hint");
    fireEvent.click(closeButton);

    expect(screen.queryByText(words("markdownPreviewer.hint.title"))).not.toBeInTheDocument();
  });

  it("should handle dark theme correctly", async () => {
    (useTheme as ReturnType<typeof vi.fn>).mockReturnValue({
      isDark: true,
      theme: "dark",
      setTheme: vi.fn(),
    });

    setup();

    await waitFor(() => {
      const codeEditor = screen.getByTestId("code-editor");
      expect(codeEditor).toBeVisible();
    });
  });

  it("should handle code changes correctly", async () => {
    setup();

    await waitFor(() => {
      expect(screen.getByTestId("code-editor")).toBeVisible();
    });

    const textarea = screen.getByTestId("code-editor-textarea");
    const newCode = "# Updated Markdown\n\nThis is updated content";
    fireEvent.change(textarea, { target: { value: newCode } });

    await waitFor(() => {
      expect(textarea).toHaveValue(newCode);

      const elements = screen.getAllByText(/This is updated content/i);
      expect(elements).toHaveLength(2);
      elements.forEach((element) => expect(element).toBeVisible());
    });
  });
});
