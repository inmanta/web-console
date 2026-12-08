import { act } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { configureAxe } from "jest-axe";
import { HttpResponse, http } from "msw";
import { words } from "@inmanta/web-console-core";
import type { Value, ValuesMap } from "@inmanta/web-console-core/Domain/EnvironmentSettings";
import { isEqual } from "@inmanta/web-console-core/Language/collection";
import { EnvironmentSettings, MockedDependencyProvider } from "@inmanta/web-console-test-utils";
import { TestMemoryRouter } from "@inmanta/web-console-test-utils/Utils/TestMemoryRouter";
import { testClient } from "@inmanta/web-console-test-utils/Utils/react-query-setup";
import { setupTestServer } from "@inmanta/web-console-test-utils/Utils/setupTestServer";
import { ModalProvider } from "@inmanta/web-console-ui/Components/ModalProvider";
import { Tab } from "./Tab";
import { formatSeconds, getCategoryTitle, getSettingLabel } from "./helpers";

const axe = configureAxe({
  rules: {
    // disable landmark rules when testing isolated components.
    region: { enabled: false },
  },
});

function setup(onUnsavedChangeCountChange = vi.fn()) {
  const component = (
    <QueryClientProvider client={testClient}>
      <TestMemoryRouter initialEntries={["/?env=env"]}>
        <MockedDependencyProvider>
          <ModalProvider>
            <Tab environmentId="env" onUnsavedChangeCountChange={onUnsavedChangeCountChange} />
          </ModalProvider>
        </MockedDependencyProvider>
      </TestMemoryRouter>
    </QueryClientProvider>
  );

  return { component };
}

/**
 * Handlers for a small settings server that starts from the base fixture: POST saves a value and
 * DELETE resets a setting to its default. Both fail for `failingSettingName`.
 */
const createSettingsHandlers = (failingSettingName?: string) => {
  let settings: ValuesMap = { ...EnvironmentSettings.base.settings };
  const createFailure = (name: string) =>
    HttpResponse.json({ message: `Invalid value for ${name}` }, { status: 400 });

  return [
    http.get("/api/v2/environment_settings", () =>
      HttpResponse.json({ data: { settings, definition: EnvironmentSettings.base.definition } })
    ),
    http.post<{ name: string }, { value: Value }>(
      "/api/v2/environment_settings/:name",
      async ({ params, request }) => {
        const name = String(params.name);

        if (name === failingSettingName) {
          return createFailure(name);
        }

        const body = await request.json();
        // Like the server, store a whole number in text, such as " 600", in its plain form.
        const storedValue =
          typeof body.value === "string" && /^\s*\d+\s*$/.test(body.value)
            ? String(Number(body.value))
            : body.value;
        settings = { ...settings, [name]: storedValue };

        return HttpResponse.json();
      }
    ),
    http.delete("/api/v2/environment_settings/:name", ({ params }) => {
      const name = String(params.name);

      if (name === failingSettingName) {
        return createFailure(name);
      }

      const { [name]: _reset, ...otherSettings } = settings;
      settings = otherSettings;

      return HttpResponse.json();
    }),
  ];
};

const createProtectedSettingHandler = (name: string, protectedBy: string) =>
  http.get("/api/v2/environment_settings", () =>
    HttpResponse.json({
      data: {
        settings: EnvironmentSettings.base.settings,
        definition: {
          ...EnvironmentSettings.base.definition,
          [name]: {
            ...EnvironmentSettings.base.definition[name],
            protected: true,
            protected_by: protectedBy,
          },
        },
      },
    })
  );

// getSettingLabel and getCategoryTitle have their own tests on fixed values in helpers.test.ts.
const findSettingRow = (name: string): Promise<HTMLElement> =>
  screen.findByRole("group", { name: getSettingLabel(name) });

const queryShownSettingLabels = () =>
  screen.queryAllByRole("heading", { level: 3 }).map((heading) => heading.textContent);

const queryUnsavedLabel = (row: HTMLElement) =>
  within(row).queryByText(words("settings.configuration.label.unsaved"));

const getUnsavedChangesBar = (count: number) =>
  screen.getByRole("region", { name: words("settings.configuration.unsavedChanges")(count) });

const queryUnsavedChangesBar = () =>
  screen.queryByRole("button", { name: words("settings.configuration.unsavedChanges.review") });

const reviewAndSave = async (count: number) => {
  await userEvent.click(
    within(getUnsavedChangesBar(count)).getByRole("button", {
      name: words("settings.configuration.unsavedChanges.review"),
    })
  );

  const dialog = await screen.findByRole("dialog");

  await userEvent.click(
    within(dialog).getByRole("button", { name: words("settings.configuration.review.save")(count) })
  );
};

// The global code editor mock in test-setup renders a textarea that forwards changes.
const setDictJson = (row: HTMLElement, value: unknown) =>
  fireEvent.change(within(row).getByTestId("code-editor-textarea"), {
    target: { value: JSON.stringify(value) },
  });

const savedAgentMap = (() => {
  const value = EnvironmentSettings.base.settings.autostart_agent_map;

  if (typeof value !== "object") {
    throw new Error("The fixture's autostart_agent_map is not a dict");
  }

  return value;
})();

const runAxe = async () => {
  await act(async () => {
    const results = await axe(document.body);

    expect(results).toHaveNoViolations();
  });
};

describe("ConfigurationTab", () => {
  const server = setupTestServer();

  beforeAll(() => {
    server.listen();
  });

  beforeEach(() => {
    server.resetHandlers();
  });

  afterEach(() => {
    testClient.clear();
    vi.restoreAllMocks();
  });

  afterAll(() => {
    server.close();
  });

  test("GIVEN ConfigurationTab THEN shows a card per category, known categories first", async () => {
    server.use(...createSettingsHandlers());

    const { component } = setup();

    render(component);

    await findSettingRow("auto_deploy");

    expect(
      screen.getAllByRole("heading", { level: 2 }).map((heading) => heading.textContent)
    ).toEqual(
      ["deploy", "agent", "compiler", "storage", "environment", "resources", "unknown"].map(
        getCategoryTitle
      )
    );
    expect(
      screen.getByText(words("settings.configuration.category.deploy.description"))
    ).toBeVisible();

    await runAxe();
  });

  test("GIVEN ConfigurationTab THEN a setting row shows its label, name, labels, input and hint", async () => {
    server.use(...createSettingsHandlers());

    const { component } = setup();

    render(component);

    const autoDeployRow = await findSettingRow("auto_deploy");

    expect(within(autoDeployRow).getByText("auto_deploy")).toBeVisible();
    expect(
      within(autoDeployRow).getByText(words("settings.configuration.label.modified"))
    ).toBeVisible();
    expect(
      within(autoDeployRow).getByText(
        `${words("settings.configuration.default")} ${words("settings.configuration.on")}`
      )
    ).toBeVisible();
    expect(
      within(autoDeployRow).getByRole("switch", { name: "Toggle-auto_deploy" })
    ).not.toBeChecked();
    expect(queryUnsavedChangesBar()).not.toBeInTheDocument();

    const agentMapRow = await findSettingRow("autostart_agent_map");

    expect(
      within(agentMapRow).getByText(words("settings.configuration.label.agentRestart"))
    ).toBeVisible();
    expect(
      within(agentMapRow).queryByText(words("settings.configuration.label.modified"))
    ).not.toBeInTheDocument();
    expect(
      within(agentMapRow).queryByRole("button", {
        name: words("settings.configuration.resetToDefault"),
      })
    ).not.toBeInTheDocument();

    const retentionRow = await findSettingRow("resource_action_logs_retention");

    expect(within(retentionRow).getByText(words("settings.configuration.unit.days"))).toBeVisible();

    // formatSeconds has its own tests on fixed values in helpers.test.ts.
    const deployIntervalRow = await findSettingRow("autostart_agent_deploy_interval");

    expect(
      within(deployIntervalRow).getByText(
        words("settings.configuration.hint.deployInterval.seconds")(
          formatSeconds(Number(EnvironmentSettings.base.settings.autostart_agent_deploy_interval))
        )
      )
    ).toBeVisible();
  });

  test("GIVEN ConfigurationTab WHEN a doc is cut off THEN Show more toggles it, and a doc that fits has no toggle", async () => {
    server.use(...createSettingsHandlers());
    vi.spyOn(Element.prototype, "scrollHeight", "get").mockImplementation(function (this: Element) {
      return this.id === "setting-auto_full_compile-doc" ? 100 : 0;
    });

    const { component } = setup();

    render(component);

    const row = await findSettingRow("auto_full_compile");
    const label = getSettingLabel("auto_full_compile");
    const showMore = await within(row).findByRole("button", {
      name: `${words("settings.configuration.doc.showMore")} ${label}`,
    });

    expect(showMore).toHaveAttribute("aria-expanded", "false");
    expect(within(row).getByRole("region", { name: label })).toHaveTextContent(
      EnvironmentSettings.definition.auto_full_compile.doc
    );

    await userEvent.click(showMore);

    expect(
      within(row).getByRole("button", {
        name: `${words("settings.configuration.doc.showLess")} ${label}`,
      })
    ).toHaveAttribute("aria-expanded", "true");

    const retentionRow = await findSettingRow("resource_action_logs_retention");

    expect(within(retentionRow).queryByRole("button", { name: /^Show/ })).not.toBeInTheDocument();
  });

  test("GIVEN ConfigurationTab WHEN searching THEN shows only the matching settings and counts", async () => {
    server.use(...createSettingsHandlers());

    const { component } = setup();

    render(component);

    await findSettingRow("auto_deploy");

    await userEvent.type(
      screen.getByRole("textbox", { name: words("settings.configuration.search") }),
      "retention"
    );

    expect(queryShownSettingLabels()).toEqual([getSettingLabel("resource_action_logs_retention")]);

    const categories = screen.getByRole("list", {
      name: words("settings.configuration.categories"),
    });

    expect(
      within(categories).getByRole("button", { name: `${getCategoryTitle("storage")} 1` })
    ).toBeVisible();
    expect(
      within(categories).getByRole("button", { name: `${getCategoryTitle("deploy")} 0` })
    ).toBeVisible();
  });

  test("GIVEN ConfigurationTab WHEN showing modified settings THEN shows the settings that differ from the default or have an unsaved change", async () => {
    server.use(...createSettingsHandlers());

    const { component } = setup();

    render(component);

    const { settings, definition } = EnvironmentSettings.base;
    const savedModifiedCount = Object.entries(settings).filter(
      ([name, value]) => !isEqual(value, definition[name].default)
    ).length;

    await userEvent.click(
      within(await findSettingRow("server_compile")).getByRole("switch", {
        name: "Toggle-server_compile",
      })
    );
    await userEvent.click(
      screen.getByRole("button", {
        name: words("settings.configuration.shownSettings.modified")(savedModifiedCount + 1),
      })
    );

    expect(queryShownSettingLabels()).toEqual(
      ["auto_deploy", "server_compile", "purge_on_delete"].map(getSettingLabel)
    );
  });

  test("GIVEN ConfigurationTab WITH only default values WHEN showing modified settings THEN says no setting is modified and can show all settings", async () => {
    server.use(
      http.get("/api/v2/environment_settings", () =>
        HttpResponse.json({
          data: { settings: {}, definition: EnvironmentSettings.base.definition },
        })
      )
    );

    const { component } = setup();

    render(component);

    await findSettingRow("auto_deploy");

    await userEvent.click(
      screen.getByRole("button", {
        name: words("settings.configuration.shownSettings.modified")(0),
      })
    );

    expect(queryShownSettingLabels()).toEqual([]);
    expect(
      screen.getByRole("heading", { name: words("settings.configuration.empty.modified.title") })
    ).toBeVisible();
    expect(
      screen.queryByRole("heading", { name: words("empty.filtered.title") })
    ).not.toBeInTheDocument();

    await userEvent.click(
      screen.getByRole("button", { name: words("settings.configuration.empty.modified.showAll") })
    );

    expect(await findSettingRow("auto_deploy")).toBeVisible();
  });

  test("GIVEN ConfigurationTab WHEN selecting a category THEN shows only its card", async () => {
    server.use(...createSettingsHandlers());

    const { component } = setup();

    render(component);

    await findSettingRow("auto_deploy");

    const compilerItem = screen.getByRole("button", {
      name: new RegExp(`^${getCategoryTitle("compiler")}`),
    });

    await userEvent.click(compilerItem);

    expect(
      screen.getAllByRole("heading", { level: 2 }).map((heading) => heading.textContent)
    ).toEqual([getCategoryTitle("compiler")]);
    expect(compilerItem).toHaveAttribute("aria-current", "true");
    expect(
      screen.getByRole("button", {
        name: new RegExp(`^${words("settings.configuration.categories.all")}`),
      })
    ).toHaveAttribute("aria-current", "false");
  });

  test("GIVEN ConfigurationTab WHEN nothing matches THEN resetting the filters shows all settings again", async () => {
    server.use(...createSettingsHandlers());

    const { component } = setup();

    render(component);

    await findSettingRow("auto_deploy");

    await userEvent.type(
      screen.getByRole("textbox", { name: words("settings.configuration.search") }),
      "no setting has this text"
    );

    expect(queryShownSettingLabels()).toEqual([]);
    expect(screen.getByRole("heading", { name: words("empty.filtered.title") })).toBeVisible();

    await userEvent.click(
      screen.getByRole("button", { name: words("resources.filters.active.resetFilters") })
    );

    expect(await findSettingRow("auto_deploy")).toBeVisible();
    expect(
      screen.getByRole("textbox", { name: words("settings.configuration.search") })
    ).toHaveValue("");
  });

  test("GIVEN ConfigurationTab WHEN editing settings of each type THEN each row shows Unsaved and the bar counts the changes", async () => {
    server.use(...createSettingsHandlers());
    const onUnsavedChangeCountChange = vi.fn();

    const { component } = setup(onUnsavedChangeCountChange);

    render(component);

    const boolRow = await findSettingRow("auto_deploy");
    const intRow = await findSettingRow("resource_action_logs_retention");
    const floatRow = await findSettingRow("recompile_backoff");
    const enumRow = await findSettingRow("agent_trigger_method_on_auto_deploy");
    const strRow = await findSettingRow("auto_full_compile");
    const dictRow = await findSettingRow("autostart_agent_map");

    for (const row of [boolRow, intRow, floatRow, enumRow, strRow, dictRow]) {
      expect(queryUnsavedLabel(row)).not.toBeInTheDocument();
    }

    await userEvent.click(within(boolRow).getByRole("switch", { name: "Toggle-auto_deploy" }));
    await userEvent.type(
      within(intRow).getByRole("spinbutton", {
        name: getSettingLabel("resource_action_logs_retention"),
      }),
      "0"
    );
    await userEvent.type(
      within(floatRow).getByRole("spinbutton", { name: getSettingLabel("recompile_backoff") }),
      "1"
    );
    await userEvent.click(
      within(enumRow).getByRole("combobox", {
        name: "EnumInput-agent_trigger_method_on_auto_deployFilterInput",
      })
    );
    await userEvent.click(screen.getByRole("option", { name: /push_full_deploy/i }));
    await userEvent.type(
      within(strRow).getByRole("textbox", { name: getSettingLabel("auto_full_compile") }),
      "0 2 * * *"
    );

    setDictJson(dictRow, { ...savedAgentMap, k: "" });

    for (const row of [boolRow, intRow, floatRow, enumRow, strRow, dictRow]) {
      expect(queryUnsavedLabel(row)).toBeVisible();
    }

    expect(getUnsavedChangesBar(6)).toBeVisible();
    expect(onUnsavedChangeCountChange).toHaveBeenLastCalledWith(6);

    await runAxe();
  });

  test("GIVEN an unsaved change WHEN clicking Undo THEN the saved value is back and the bar is gone", async () => {
    server.use(...createSettingsHandlers());

    const { component } = setup();

    render(component);

    const row = await findSettingRow("auto_deploy");
    const toggle = within(row).getByRole("switch", { name: "Toggle-auto_deploy" });

    await userEvent.click(toggle);

    expect(toggle).toBeChecked();
    expect(
      within(row).getByText(
        `${words("settings.configuration.savedValue")} ${words("settings.configuration.off")}`
      )
    ).toBeVisible();
    expect(
      within(row).queryByText(words("settings.configuration.label.modified"))
    ).not.toBeInTheDocument();

    await userEvent.click(
      within(row).getByRole("button", { name: words("settings.configuration.undo") })
    );

    expect(toggle).not.toBeChecked();
    expect(queryUnsavedLabel(row)).not.toBeInTheDocument();
    expect(queryUnsavedChangesBar()).not.toBeInTheDocument();
  });

  test("GIVEN unsaved changes WHEN clicking Discard THEN every saved value is back", async () => {
    server.use(...createSettingsHandlers());

    const { component } = setup();

    render(component);

    const autoDeployToggle = within(await findSettingRow("auto_deploy")).getByRole("switch", {
      name: "Toggle-auto_deploy",
    });
    const serverCompileToggle = within(await findSettingRow("server_compile")).getByRole("switch", {
      name: "Toggle-server_compile",
    });

    await userEvent.click(autoDeployToggle);
    await userEvent.click(serverCompileToggle);
    await userEvent.click(
      within(getUnsavedChangesBar(2)).getByRole("button", {
        name: words("settings.configuration.unsavedChanges.discard"),
      })
    );

    expect(autoDeployToggle).not.toBeChecked();
    expect(serverCompileToggle).toBeChecked();
    expect(queryUnsavedChangesBar()).not.toBeInTheDocument();
  });

  test("GIVEN an invalid value WHEN editing THEN the field shows the error and saving is disabled", async () => {
    server.use(...createSettingsHandlers());

    const { component } = setup();

    render(component);

    const row = await findSettingRow("resource_action_logs_retention");

    await userEvent.type(
      within(row).getByRole("spinbutton", {
        name: getSettingLabel("resource_action_logs_retention"),
      }),
      ".5"
    );

    expect(within(row).getByText(words("settings.configuration.error.wholeNumber"))).toBeVisible();

    const bar = getUnsavedChangesBar(1);

    expect(
      within(bar).getByText(words("settings.configuration.unsavedChanges.invalid"))
    ).toBeVisible();
    expect(
      within(bar).getByRole("button", {
        name: words("settings.configuration.unsavedChanges.review"),
      })
    ).toBeDisabled();
  });

  test("GIVEN a deploy interval that isn't smaller than the repair interval THEN only the edited field shows the error", async () => {
    server.use(...createSettingsHandlers());

    const { component } = setup();

    render(component);

    const deployRow = await findSettingRow("autostart_agent_deploy_interval");
    const repairRow = await findSettingRow("autostart_agent_repair_interval");
    const repairSeconds = Number(EnvironmentSettings.base.settings.autostart_agent_repair_interval);
    const deployInput = within(deployRow).getByRole("textbox", {
      name: getSettingLabel("autostart_agent_deploy_interval"),
    });

    await userEvent.clear(deployInput);
    await userEvent.type(deployInput, String(repairSeconds));

    expect(
      within(deployRow).getByText(
        words("settings.configuration.error.deployIntervalNotSmaller")(repairSeconds)
      )
    ).toBeVisible();
    expect(
      within(repairRow).queryByText(
        words("settings.configuration.error.repairIntervalNotLarger")(repairSeconds)
      )
    ).not.toBeInTheDocument();
  });

  test("GIVEN an unsaved change WHEN reviewing and saving THEN the change is saved and the bar is gone", async () => {
    server.use(...createSettingsHandlers());

    const { component } = setup();

    render(component);

    const row = await findSettingRow("auto_deploy");
    const toggle = within(row).getByRole("switch", { name: "Toggle-auto_deploy" });

    await userEvent.click(toggle);
    await userEvent.click(
      within(getUnsavedChangesBar(1)).getByRole("button", {
        name: words("settings.configuration.unsavedChanges.review"),
      })
    );

    const dialog = await screen.findByRole("dialog");

    expect(within(dialog).getByText(getSettingLabel("auto_deploy"))).toBeVisible();
    expect(
      within(dialog).getByText(words("settings.configuration.off"), { selector: "del" })
    ).toBeVisible();

    await runAxe();

    await userEvent.click(
      within(dialog).getByRole("button", { name: words("settings.configuration.review.save")(1) })
    );

    expect(await screen.findByText(words("settings.configuration.saved")(1))).toBeVisible();
    expect(toggle).toBeChecked();
    expect(queryUnsavedLabel(row)).not.toBeInTheDocument();
    expect(queryUnsavedChangesBar()).not.toBeInTheDocument();
  });

  test("GIVEN a value the server stores in another form WHEN saving THEN the change is no longer unsaved", async () => {
    server.use(...createSettingsHandlers());

    const { component } = setup();

    render(component);

    const deployRow = await findSettingRow("autostart_agent_deploy_interval");
    const deployInput = within(deployRow).getByRole("textbox", {
      name: getSettingLabel("autostart_agent_deploy_interval"),
    });

    await userEvent.clear(deployInput);
    await userEvent.type(deployInput, " 700");
    await userEvent.click(
      within(getUnsavedChangesBar(1)).getByRole("button", {
        name: words("settings.configuration.unsavedChanges.review"),
      })
    );
    await userEvent.click(
      within(await screen.findByRole("dialog")).getByRole("button", {
        name: words("settings.configuration.review.save")(1),
      })
    );

    expect(await screen.findByText(words("settings.configuration.saved")(1))).toBeVisible();
    await waitFor(() => expect(deployInput).toHaveValue("700"));
    expect(queryUnsavedLabel(deployRow)).not.toBeInTheDocument();
    expect(queryUnsavedChangesBar()).not.toBeInTheDocument();
  });

  test("GIVEN a change that restarts agents WHEN reviewing THEN the dialog warns about it", async () => {
    server.use(...createSettingsHandlers());

    const { component } = setup();

    render(component);

    const agentRestartSetting = "autostart_agent_deploy_splay_time";
    const row = await findSettingRow(agentRestartSetting);

    await userEvent.type(
      within(row).getByRole("spinbutton", { name: getSettingLabel(agentRestartSetting) }),
      "0"
    );
    await userEvent.click(
      within(getUnsavedChangesBar(1)).getByRole("button", {
        name: words("settings.configuration.unsavedChanges.review"),
      })
    );

    expect(
      within(await screen.findByRole("dialog")).getByText(
        words("settings.configuration.review.warning.agentRestart")
      )
    ).toBeVisible();
  });

  test("GIVEN two unsaved changes WHEN one fails to save THEN the failed one stays unsaved and the error toast names it", async () => {
    server.use(...createSettingsHandlers("auto_deploy"));

    const { component } = setup();

    render(component);

    const autoDeployRow = await findSettingRow("auto_deploy");
    const serverCompileRow = await findSettingRow("server_compile");

    await userEvent.click(
      within(autoDeployRow).getByRole("switch", { name: "Toggle-auto_deploy" })
    );
    await userEvent.click(
      within(serverCompileRow).getByRole("switch", { name: "Toggle-server_compile" })
    );
    await reviewAndSave(2);

    expect(await screen.findByText(words("settings.update.failed"))).toBeVisible();
    expect(
      screen.getByText(
        words("settings.configuration.saveFailure")(
          getSettingLabel("auto_deploy"),
          "Invalid value for auto_deploy"
        )
      )
    ).toBeVisible();
    expect(screen.getByText(words("settings.configuration.saved")(1))).toBeVisible();
    expect(
      await within(serverCompileRow).findByText(words("settings.configuration.label.modified"))
    ).toBeVisible();
    expect(queryUnsavedLabel(autoDeployRow)).toBeVisible();
    expect(getUnsavedChangesBar(1)).toBeVisible();
  });

  test("GIVEN a modified setting WHEN resetting to default and saving THEN the setting is reset", async () => {
    server.use(...createSettingsHandlers());

    const { component } = setup();

    render(component);

    const row = await findSettingRow("auto_deploy");
    const toggle = within(row).getByRole("switch", { name: "Toggle-auto_deploy" });

    expect(toggle).not.toBeChecked();

    await userEvent.click(
      within(row).getByRole("button", { name: words("settings.configuration.resetToDefault") })
    );

    expect(toggle).toBeChecked();
    expect(queryUnsavedLabel(row)).toBeVisible();

    await reviewAndSave(1);

    expect(await screen.findByText(words("settings.configuration.saved")(1))).toBeVisible();
    await waitFor(() => expect(queryUnsavedLabel(row)).not.toBeInTheDocument());
    expect(
      within(row).queryByRole("button", { name: words("settings.configuration.resetToDefault") })
    ).not.toBeInTheDocument();
    expect(
      within(row).queryByText(words("settings.configuration.label.modified"))
    ).not.toBeInTheDocument();
    expect(toggle).toBeChecked();
  });

  test("GIVEN unsaved changes WHEN saving THEN disables the inputs and shows a spinner until the save is done", async () => {
    let finishSave = () => {};
    const saveFinished = new Promise<void>((resolve) => {
      finishSave = resolve;
    });

    server.use(
      http.post("/api/v2/environment_settings/:name", async () => {
        await saveFinished;

        return HttpResponse.json();
      }),
      ...createSettingsHandlers()
    );

    const { component } = setup();

    render(component);

    const row = await findSettingRow("server_compile");
    const toggle = within(row).getByRole("switch", { name: "Toggle-server_compile" });

    await userEvent.click(toggle);
    await reviewAndSave(1);

    expect(toggle).toBeDisabled();
    expect(within(getUnsavedChangesBar(1)).getByRole("progressbar")).toBeVisible();

    finishSave();

    expect(await screen.findByText(words("settings.configuration.saved")(1))).toBeVisible();
    expect(toggle).toBeEnabled();
  });

  test("GIVEN ConfigurationTab and dict input WHEN removing a default key THEN shows an error and blocks saving", async () => {
    server.use(...createSettingsHandlers());

    const { component } = setup();

    render(component);

    const row = await findSettingRow("autostart_agent_map");
    const defaultKeys = Object.keys(
      EnvironmentSettings.base.definition.autostart_agent_map.default
    );

    setDictJson(row, { otherKey: "" });

    expect(
      within(row).getByText(
        words("settings.configuration.error.missingDefaultKeys")(defaultKeys.join(", "))
      )
    ).toBeVisible();
    expect(
      within(getUnsavedChangesBar(1)).getByRole("button", {
        name: words("settings.configuration.unsavedChanges.review"),
      })
    ).toBeDisabled();
  });

  test("GIVEN ConfigurationTab and dict input WHEN entering a value that isn't text, a number or true/false THEN shows an error and keeps the draft", async () => {
    server.use(...createSettingsHandlers());

    const { component } = setup();

    render(component);

    const row = await findSettingRow("autostart_agent_map");

    setDictJson(row, { ...savedAgentMap, k: { nested: 1 } });

    expect(within(row).getByText(words("settings.configuration.error.dictValues"))).toBeVisible();
    expect(queryUnsavedLabel(row)).not.toBeInTheDocument();
  });

  test("GIVEN ConfigurationTab and dict input WHEN adding an entry and saving THEN the entry is saved", async () => {
    server.use(...createSettingsHandlers());

    const { component } = setup();

    render(component);

    const row = await findSettingRow("autostart_agent_map");
    const value = { ...savedAgentMap, testKey: "testValue" };

    setDictJson(row, value);
    await reviewAndSave(1);

    expect(await screen.findByText(words("settings.configuration.saved")(1))).toBeVisible();
    await waitFor(() => expect(queryUnsavedChangesBar()).not.toBeInTheDocument());
    expect(JSON.parse(within(row).getByTestId("code-editor-content").textContent ?? "")).toEqual(
      value
    );
  });

  test("GIVEN ConfigurationTab WITH protected dict setting THEN disables editing", async () => {
    server.use(createProtectedSettingHandler("autostart_agent_map", "project.yml"));

    const { component } = setup();

    render(component);

    const row = await findSettingRow("autostart_agent_map");

    expect(within(row).getByText(words("settings.protected.message")("project.yml"))).toBeVisible();
    expect(within(row).getByTestId("DictInput-autostart_agent_map")).toHaveAttribute(
      "aria-disabled",
      "true"
    );
    expect(within(row).queryByTestId("code-editor-textarea")).not.toBeInTheDocument();

    await runAxe();
  });

  test("GIVEN ConfigurationTab WITH protected enum field THEN disables editing", async () => {
    server.use(createProtectedSettingHandler("agent_trigger_method_on_auto_deploy", "project.yml"));

    const { component } = setup();

    render(component);

    const row = await findSettingRow("agent_trigger_method_on_auto_deploy");

    // Check that the toggle button (which contains the combobox) is disabled by CSS class
    const toggle = within(row).getByTestId("EnumInput-agent_trigger_method_on_auto_deploy-toggle");
    expect(toggle).toHaveClass("pf-m-disabled");

    await runAxe();
  });

  test("GIVEN ConfigurationTab WITH protected boolean field THEN disables editing and resetting and does not count it as modified", async () => {
    server.use(createProtectedSettingHandler("auto_deploy", "config.yml"));

    const { component } = setup();

    render(component);

    const row = await findSettingRow("auto_deploy");

    expect(within(row).getByText(words("settings.protected.message")("config.yml"))).toBeVisible();
    expect(
      within(row).queryByText(words("settings.configuration.label.modified"))
    ).not.toBeInTheDocument();
    expect(within(row).getByRole("switch", { name: "Toggle-auto_deploy" })).toBeDisabled();
    expect(
      within(row).getByRole("button", { name: words("settings.configuration.resetToDefault") })
    ).toBeDisabled();

    await runAxe();
  });

  test("GIVEN ConfigurationTab WITH protected integer field THEN disables editing", async () => {
    server.use(createProtectedSettingHandler("autostart_agent_interval", "environment.yml"));

    const { component } = setup();

    render(component);

    const row = await findSettingRow("autostart_agent_interval");

    expect(
      within(row).getByText(words("settings.protected.message")("environment.yml"))
    ).toBeVisible();
    expect(
      within(row).getByRole("spinbutton", { name: getSettingLabel("autostart_agent_interval") })
    ).toBeDisabled();

    await runAxe();
  });

  test("GIVEN ConfigurationTab WITH protected positive float field THEN disables editing", async () => {
    server.use(createProtectedSettingHandler("recompile_backoff", "project.yml"));

    const { component } = setup();

    render(component);

    const row = await findSettingRow("recompile_backoff");

    expect(within(row).getByText(words("settings.protected.message")("project.yml"))).toBeVisible();
    expect(
      within(row).getByRole("spinbutton", { name: getSettingLabel("recompile_backoff") })
    ).toBeDisabled();

    await runAxe();
  });

  test("GIVEN ConfigurationTab WITH protected string field THEN disables editing", async () => {
    server.use(createProtectedSettingHandler("auto_full_compile", "server.conf"));

    const { component } = setup();

    render(component);

    const row = await findSettingRow("auto_full_compile");

    expect(within(row).getByText(words("settings.protected.message")("server.conf"))).toBeVisible();
    expect(
      within(row).getByRole("textbox", { name: getSettingLabel("auto_full_compile") })
    ).toBeDisabled();

    await runAxe();
  });

  test("ConfigurationTab can display unknown setting types as strings", async () => {
    server.use(...createSettingsHandlers());

    const { component } = setup();

    render(component);

    const row = await findSettingRow("an_unknown_setting_type");
    const field = within(row).getByRole("textbox", {
      name: getSettingLabel("an_unknown_setting_type"),
    });

    expect(field).toBeInTheDocument();
    expect(field).toHaveValue("false");

    await runAxe();
  });
});
