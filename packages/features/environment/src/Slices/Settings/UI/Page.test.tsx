import { QueryClientProvider } from "@tanstack/react-query";
import { render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { HttpResponse, http } from "msw";
import { words } from "@inmanta/web-console-core";
import {
  Environment,
  EnvironmentSettings,
  MockedDependencyProvider,
  Project,
} from "@inmanta/web-console-test-utils";
import { TestMemoryRouter } from "@inmanta/web-console-test-utils/Utils/TestMemoryRouter";
import { testClient } from "@inmanta/web-console-test-utils/Utils/react-query-setup";
import { setupTestServer } from "@inmanta/web-console-test-utils/Utils/setupTestServer";
import { ModalProvider } from "@inmanta/web-console-ui/Components/ModalProvider";
import { Page } from "./Page";
import { getSettingLabel } from "./Tabs/Configuration/helpers";

const setup = () => (
  <QueryClientProvider client={testClient}>
    <TestMemoryRouter initialEntries={["/?env=env&state.Settings.tab=Configuration"]}>
      <MockedDependencyProvider>
        <ModalProvider>
          <Page />
        </ModalProvider>
      </MockedDependencyProvider>
    </TestMemoryRouter>
  </QueryClientProvider>
);

const getTab = (name: string) => screen.getByRole("tab", { name: new RegExp(`^${name}`) });

const badgeText = words("settings.configuration.unsavedChanges.badge");

/**
 * Finds the unsaved changes badge on the Configuration tab, with its count and screen reader text.
 */
const queryUnsavedChangesBadge = () =>
  within(getTab(words("settings.tabs.configuration"))).queryByText(badgeText)?.parentElement ??
  null;

describe("Settings Page", () => {
  const server = setupTestServer(
    http.get("/api/v2/environment_settings", () =>
      HttpResponse.json({ data: EnvironmentSettings.base })
    ),
    http.get("/api/v2/project", () => HttpResponse.json({ data: Project.list })),
    http.get("/api/v2/environment/:id", () => HttpResponse.json({ data: Environment.env }))
  );

  beforeAll(() => {
    server.listen();
  });

  afterEach(() => {
    testClient.clear();
    server.resetHandlers();
    vi.unstubAllGlobals();
  });

  afterAll(() => {
    server.close();
  });

  test("GIVEN unsaved configuration changes THEN the tab shows their count, and switching tabs asks to discard them", async () => {
    const confirm = vi.fn(() => false);
    vi.stubGlobal("confirm", confirm);

    render(setup());

    const row = await screen.findByRole("group", { name: getSettingLabel("auto_deploy") });

    await userEvent.click(within(row).getByRole("switch", { name: "Toggle-auto_deploy" }));

    const configurationTab = getTab(words("settings.tabs.configuration"));

    expect(queryUnsavedChangesBadge()).toHaveTextContent(`1${badgeText}`);

    await userEvent.click(getTab(words("settings.tabs.environment")));

    expect(confirm).toHaveBeenCalledWith(words("settings.configuration.unsavedChanges.leave"));
    expect(configurationTab).toHaveAttribute("aria-selected", "true");

    confirm.mockReturnValue(true);
    await userEvent.click(getTab(words("settings.tabs.environment")));

    expect(getTab(words("settings.tabs.environment"))).toHaveAttribute("aria-selected", "true");
    expect(queryUnsavedChangesBadge()).not.toBeInTheDocument();
  });

  test("GIVEN unsaved configuration changes WHEN filtering the settings THEN does not ask to discard them", async () => {
    const confirm = vi.fn(() => false);
    vi.stubGlobal("confirm", confirm);

    render(setup());

    const row = await screen.findByRole("group", { name: getSettingLabel("auto_deploy") });

    await userEvent.click(within(row).getByRole("switch", { name: "Toggle-auto_deploy" }));
    await userEvent.type(
      screen.getByRole("textbox", { name: words("settings.configuration.search") }),
      "auto"
    );

    expect(confirm).not.toHaveBeenCalled();
    expect(queryUnsavedChangesBadge()).toHaveTextContent(`1${badgeText}`);
  });
});
