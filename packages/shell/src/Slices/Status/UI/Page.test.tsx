import { act } from "react";
import { Page } from "@patternfly/react-core";
import { screen, waitFor, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { axe } from "jest-axe";
import { delay, http, HttpResponse } from "msw";
import { words } from "@inmanta/web-console-core";
import { PrimaryArchiveHelper } from "@inmanta/web-console-core/Common/PrimaryArchiveHelper";
import { ServerStatus } from "@inmanta/web-console-test-utils/Data";
import { MockOrchestratorProvider } from "@inmanta/web-console-test-utils/Mock/MockOrchestratorProvider";
import { renderWithProviders } from "@inmanta/web-console-test-utils/Utils/renderWithProviders";
import { setupTestServer } from "@inmanta/web-console-test-utils/Utils/setupTestServer";
import { StatusPage } from ".";

const setup = () =>
  renderWithProviders(
    <Page>
      <StatusPage />
    </Page>
  );

describe("StatusPage", () => {
  const server = setupTestServer(
    http.get("/api/v1/serverstatus", () => {
      return HttpResponse.json({ data: ServerStatus.withLsm });
    })
  );

  beforeAll(() => server.listen());
  beforeEach(() => server.resetHandlers());

  afterAll(() => {
    server.close();
    vi.resetAllMocks();
  });

  test("GIVEN StatusPage THEN shows server status", async () => {
    server.use(
      http.get("/api/v1/serverstatus", () => {
        return HttpResponse.json({ data: ServerStatus.withLsm });
      })
    );
    setup();

    expect(await screen.findByRole("list", { name: "StatusList" })).toBeVisible();
    expect(
      screen.getByRole("listitem", {
        name: "StatusItem-Inmanta Service Orchestrator",
      })
    ).toBeVisible();
    expect(
      screen.getByRole("listitem", {
        name: "StatusItem-lsm",
      })
    ).toBeVisible();
    expect(
      screen.getByRole("listitem", {
        name: "StatusItem-lsm.database",
      })
    ).toBeVisible();

    await act(async () => {
      const results = await axe(document.body);

      expect(results).toHaveNoViolations();
    });
  });

  test("GIVEN StatusPage without support extension THEN download button is not present", async () => {
    vi.spyOn(MockOrchestratorProvider.prototype, "isSupportEnabled").mockReturnValue(false);
    setup();

    expect(screen.queryByRole("button", { name: "DownloadArchiveButton" })).not.toBeInTheDocument();

    await act(async () => {
      const results = await axe(document.body);

      expect(results).toHaveNoViolations();
    });
  });

  test("GIVEN StatusPage with support extension THEN download button is present", async () => {
    vi.spyOn(MockOrchestratorProvider.prototype, "isSupportEnabled").mockReturnValue(true);

    setup();

    expect(screen.getByRole("button", { name: "DownloadArchiveButton" })).toBeVisible();

    await act(async () => {
      const results = await axe(document.body);

      expect(results).toHaveNoViolations();
    });
  });

  test("GIVEN StatusPage with support extension WHEN user click download THEN button goes through correct phases", async () => {
    vi.spyOn(PrimaryArchiveHelper.prototype, "triggerDownload").mockImplementation(
      () => new Blob(["testing"], { type: "application/octet-stream" })
    );

    server.use(
      http.get("/api/v1/support", () => {
        return HttpResponse.json({ data: ServerStatus.withSupport });
      }),
      http.get("/api/v2/support", async () => {
        await delay(100);

        return HttpResponse.json(ServerStatus.supportArchiveBase64);
      })
    );
    setup();

    const downloadButton = screen.getByRole("button", {
      name: "DownloadArchiveButton",
    });

    expect(downloadButton).toHaveTextContent(words("status.supportArchive.action.download"));

    await userEvent.click(downloadButton);

    expect(downloadButton).toHaveTextContent(words("status.supportArchive.action.downloading"));

    await waitFor(() =>
      expect(downloadButton).toHaveTextContent(words("status.supportArchive.action.download"))
    );

    await act(async () => {
      const results = await axe(document.body);

      expect(results).toHaveNoViolations();
    });
  });

  test("GIVEN StatusPage with support extension WHEN user click download and response is error THEN error is shown", async () => {
    server.use(
      http.get("/api/v1/support", () => {
        return HttpResponse.json({ data: ServerStatus.withSupport });
      }),
      http.get("/api/v2/support", () => {
        return HttpResponse.json({ message: "error" }, { status: 500 });
      })
    );
    setup();

    const downloadButton = await screen.findByRole("button", {
      name: "DownloadArchiveButton",
    });

    expect(downloadButton).toHaveTextContent(words("status.supportArchive.action.download"));

    await userEvent.click(downloadButton);

    const errorContainer = await screen.findByTestId("ToastAlert");

    expect(errorContainer).toBeVisible();
    expect(within(errorContainer).getByText("error")).toBeVisible();

    await act(async () => {
      const results = await axe(document.body);

      expect(results).toHaveNoViolations();
    });
  });
});
