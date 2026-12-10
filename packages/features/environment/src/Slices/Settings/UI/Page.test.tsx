import { screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { HttpResponse, http } from "msw";
import { words } from "@inmanta/web-console-core";
import { Environment, EnvironmentSettings, Project } from "@inmanta/web-console-test-utils";
import { renderWithProviders } from "@inmanta/web-console-test-utils/Utils/renderWithProviders";
import { setupTestServer } from "@inmanta/web-console-test-utils/Utils/setupTestServer";
import { Page } from "./Page";
import { applyDefinitionOverrides } from "./Tabs/Configuration/definitionOverrides";
import { getSettingLabel } from "./Tabs/Configuration/helpers";

// applyDefinitionOverrides and getSettingLabel have their own tests on fixed values.
const autoDeployLabel = getSettingLabel(
  applyDefinitionOverrides(EnvironmentSettings.base.definition).auto_deploy
);

const renderPage = () =>
  renderWithProviders(<Page />, {
    initialEntries: ["/?env=env&state.Settings.tab=Configuration"],
  });

const getTab = (name: string) => screen.getByRole("tab", { name: new RegExp(`^${name}`) });

const badgeText = words("settings.configuration.unsavedChanges.badge");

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
    server.resetHandlers();
    vi.unstubAllGlobals();
  });

  afterAll(() => {
    server.close();
  });

  test("GIVEN unsaved configuration changes THEN the tab shows their count, and switching tabs asks to discard them", async () => {
    const confirm = vi.fn(() => false);
    vi.stubGlobal("confirm", confirm);

    renderPage();

    const row = await screen.findByRole("group", { name: autoDeployLabel });

    await userEvent.click(within(row).getByRole("switch", { name: autoDeployLabel }));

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

    renderPage();

    const row = await screen.findByRole("group", { name: autoDeployLabel });

    await userEvent.click(within(row).getByRole("switch", { name: autoDeployLabel }));
    await userEvent.type(
      screen.getByRole("textbox", { name: words("settings.configuration.search") }),
      "auto"
    );

    expect(confirm).not.toHaveBeenCalled();
    expect(queryUnsavedChangesBadge()).toHaveTextContent(`1${badgeText}`);
  });
});
