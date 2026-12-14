import { screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { HttpResponse, http } from "msw";
import { words } from "@inmanta/web-console-core";
import { Environment, EnvironmentSettings, Project } from "@inmanta/web-console-test-utils";
import { renderWithProviders } from "@inmanta/web-console-test-utils/Utils/renderWithProviders";
import { setupTestServer } from "@inmanta/web-console-test-utils/Utils/setupTestServer";
import { Page } from "./Page";
import { formatCategoryTitle, getSettingLabel } from "./Tabs/Configuration/helpers";

// getSettingLabel and formatCategoryTitle have their own tests on fixed values.
const autoDeployLabel = getSettingLabel("auto_deploy");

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

  test("GIVEN a running environment THEN the Environment tab shows its status, its modified settings and its ids", async () => {
    renderWithProviders(<Page />, { initialEntries: ["/?env=env"] });

    const operationsCard = await screen.findByRole("region", {
      name: words("settings.environment.operations.title"),
    });

    expect(
      within(operationsCard).getByText(words("settings.environment.operations.status.running"))
    ).toBeVisible();
    expect(
      within(operationsCard).getByRole("button", {
        name: words("settings.environment.operations.halt"),
      })
    ).toBeVisible();
    expect(
      await within(operationsCard).findByText(
        words("settings.environment.operations.changedFromDefault")(2, 20)
      )
    ).toBeVisible();

    const identifiersCard = screen.getByRole("region", {
      name: words("settings.environment.identifiers.title"),
    });

    expect(within(identifiersCard).getByText(Environment.env.id)).toBeVisible();
    expect(within(identifiersCard).getByText(Environment.env.project_id)).toBeVisible();
  });

  test("GIVEN the settings call fails THEN the Environment tab still shows the environment, and only the Operations card shows the error", async () => {
    server.use(
      http.get("/api/v2/environment_settings", () =>
        HttpResponse.json({ message: "settings unavailable" }, { status: 500 })
      )
    );
    renderWithProviders(<Page />, { initialEntries: ["/?env=env"] });

    const operationsCard = await screen.findByRole("region", {
      name: words("settings.environment.operations.title"),
    });

    expect(
      await within(operationsCard).findByText(words("error.general")("settings unavailable"))
    ).toBeVisible();
    const identifiersCard = screen.getByRole("region", {
      name: words("settings.environment.identifiers.title"),
    });

    expect(within(identifiersCard).getByText(Environment.env.id)).toBeVisible();
  });

  test("GIVEN the Environment tab WHEN clicking Review THEN the Configuration tab opens on the modified settings", async () => {
    renderWithProviders(<Page />, { initialEntries: ["/?env=env"] });

    await userEvent.click(
      await screen.findByRole("link", { name: words("settings.environment.operations.review") })
    );

    expect(getTab(words("settings.tabs.configuration"))).toHaveAttribute("aria-selected", "true");
    const modifiedToggleText = words("settings.configuration.shownSettings.modified")(2);

    expect(await screen.findByRole("button", { name: modifiedToggleText })).toHaveAttribute(
      "aria-pressed",
      "true"
    );
  });

  test("GIVEN a protected environment WHEN clicking Protection settings THEN the Configuration tab opens on the category of the protection setting", async () => {
    renderWithProviders(<Page />, {
      initialEntries: ["/?env=env"],
      env: {
        ...Environment.env,
        settings: { ...Environment.env.settings, protected_environment: true },
      },
    });

    await userEvent.click(
      await screen.findByRole("link", {
        name: words("settings.environment.dangerZone.protectionSettings"),
      })
    );

    expect(getTab(words("settings.tabs.configuration"))).toHaveAttribute("aria-selected", "true");
    await screen.findByRole("group", {
      name: getSettingLabel("protected_environment"),
    });
    expect(
      screen.getAllByRole("heading", { level: 2 }).map((heading) => heading.textContent)
    ).toEqual([
      formatCategoryTitle(EnvironmentSettings.base.definition.protected_environment.section),
    ]);
  });

  test("GIVEN a halted environment THEN the Operations card shows it, and Resume asks to confirm", async () => {
    server.use(
      http.get("/api/v2/environment/:id", () =>
        HttpResponse.json({ data: { ...Environment.env, halted: true } })
      )
    );

    renderWithProviders(<Page />, { initialEntries: ["/?env=env"] });

    const operationsCard = await screen.findByRole("region", {
      name: words("settings.environment.operations.title"),
    });

    expect(
      await within(operationsCard).findByText(
        words("settings.environment.operations.status.halted")
      )
    ).toBeVisible();

    await userEvent.click(
      within(operationsCard).getByRole("button", {
        name: words("settings.environment.operations.resume"),
      })
    );

    expect(await screen.findByText(words("environment.resume.details"))).toBeVisible();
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
