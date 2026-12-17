import { screen, waitFor, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { words } from "@inmanta/web-console-core";
import { Service } from "@inmanta/web-console-test-utils";
import { instanceData, logsResponse, serviceModel } from "../../../Test/mockData";
import { defaultServer, serverFailedActions } from "../../../Test/mockServer";
import { instanceName, setupServiceInstanceDetails } from "../../../Test/testSetup";

const mockedUsedNavigate = vi.hoisted(() => vi.fn());

vi.mock("react-router", async (importOriginal) => {
  const actual = await importOriginal<typeof import("react-router")>();

  return {
    ...actual,
    useNavigate: () => mockedUsedNavigate,
  };
});

describe("Page Actions - Success", () => {
  const server = defaultServer;

  beforeAll(() => server.listen());

  afterEach(() => {
    server.resetHandlers();
    vi.clearAllMocks();
  });

  afterAll(() => server.close());

  it("Deploy actions - deploys the instance's resources through deploy_filtered", async () => {
    let body: unknown;

    server.use(
      http.post("/api/v2/deploy_filtered", async ({ request }) => {
        body = await request.json();

        return HttpResponse.json({});
      })
    );

    setupServiceInstanceDetails();

    expect(
      await screen.findByRole("region", { name: "Instance-Details-Success" })
    ).toBeInTheDocument();

    const deployButton = screen.getByRole("button", {
      name: words("resources.compoundStateSummary.deploy"),
    });
    await waitFor(() => expect(deployButton).toBeEnabled());
    await userEvent.click(deployButton);

    const dialog = await screen.findByRole("dialog");

    expect(
      within(dialog).getByText(words("resources.resourceActions.confirm.instance.title"))
    ).toBeVisible();

    await userEvent.click(
      within(dialog).getByRole("button", { name: words("resources.compoundStateSummary.deploy") })
    );

    await waitFor(() =>
      expect(body).toEqual({
        filter: { isOrphan: false, serviceInstance: [instanceData.id] },
        agent_trigger_method: "push_incremental_deploy",
      })
    );
  });

  it("Deploy actions - offers the owned-services scope when the service type owns entities", async () => {
    let body: unknown;

    server.use(
      http.get("/lsm/v1/service_catalog/mobileCore", () =>
        HttpResponse.json({ data: { ...serviceModel, owned_entities: ["l2Connect"] } })
      ),
      http.post("/api/v2/deploy_filtered", async ({ request }) => {
        body = await request.json();

        return HttpResponse.json({});
      })
    );

    setupServiceInstanceDetails();

    expect(
      await screen.findByRole("region", { name: "Instance-Details-Success" })
    ).toBeInTheDocument();

    const deployButton = screen.getByRole("button", {
      name: words("resources.compoundStateSummary.deploy"),
    });
    await waitFor(() => expect(deployButton).toBeEnabled());
    await userEvent.click(deployButton);

    const dialog = await screen.findByRole("dialog");

    await userEvent.click(
      within(dialog).getByRole("radio", {
        name: new RegExp(words("resources.resourceActions.confirm.owned.title"), "i"),
      })
    );

    await userEvent.click(
      within(dialog).getByRole("button", { name: words("resources.compoundStateSummary.deploy") })
    );

    await waitFor(() =>
      expect(body).toEqual({
        filter: { isOrphan: false, serviceInstance: [instanceData.id], includeOwned: true },
        agent_trigger_method: "push_incremental_deploy",
      })
    );
  });

  it("Deploy actions - disables the split button when the instance explicitly has zero resources", async () => {
    server.use(
      http.get("/lsm/v1/service_inventory/mobileCore/1d96a1ab", () =>
        HttpResponse.json({
          data: {
            ...instanceData,
            deployment_progress: { deployed: 0, waiting: 0, failed: 0, total: 0 },
          },
        })
      )
    );

    setupServiceInstanceDetails();

    expect(
      await screen.findByRole("region", { name: "Instance-Details-Success" })
    ).toBeInTheDocument();

    await waitFor(() =>
      expect(
        screen.getByRole("button", { name: words("resources.compoundStateSummary.deploy") })
      ).toBeDisabled()
    );
  });

  it("Deploy actions - offers the instance scope without a count when deployment progress is unknown", async () => {
    server.use(
      http.get("/lsm/v1/service_inventory/mobileCore/1d96a1ab", () =>
        HttpResponse.json({ data: { ...instanceData, deployment_progress: null } })
      )
    );

    setupServiceInstanceDetails();

    expect(
      await screen.findByRole("region", { name: "Instance-Details-Success" })
    ).toBeInTheDocument();

    const deployButton = screen.getByRole("button", {
      name: words("resources.compoundStateSummary.deploy"),
    });
    await waitFor(() => expect(deployButton).toBeEnabled());
    await userEvent.click(deployButton);

    const dialog = await screen.findByRole("dialog");

    expect(
      within(dialog).getByRole("radio", {
        name: new RegExp(words("resources.resourceActions.confirm.instance.title"), "i"),
      })
    ).toBeVisible();
    expect(within(dialog).queryByText(/\d+ resource/i)).not.toBeInTheDocument();
  });

  it("Deploy actions - disables the split button when the service catalog fails to load", async () => {
    server.use(
      http.get("/lsm/v1/service_catalog/mobileCore", () =>
        HttpResponse.json({ message: "catalog unavailable" }, { status: 500 })
      )
    );

    setupServiceInstanceDetails();

    expect(
      await screen.findByRole("region", { name: "Instance-Details-Success" })
    ).toBeInTheDocument();

    await waitFor(() =>
      expect(
        screen.getByRole("button", { name: words("resources.compoundStateSummary.deploy") })
      ).toBeDisabled()
    );
  });

  it("Deploy actions - disables the split button when the instance is deleted", async () => {
    server.use(
      http.get("/lsm/v1/service_inventory/mobileCore/1d96a1ab", () =>
        HttpResponse.json({ data: { ...instanceData, deleted: true } })
      )
    );

    setupServiceInstanceDetails();

    expect(
      await screen.findByRole("region", { name: "Instance-Details-Success" })
    ).toBeInTheDocument();

    await waitFor(() =>
      expect(
        screen.getByRole("button", { name: words("resources.compoundStateSummary.deploy") })
      ).toBeDisabled()
    );
  });

  it("Deploy actions - keeps the split button disabled while the service catalog is loading", async () => {
    server.use(http.get("/lsm/v1/service_catalog/mobileCore", () => new Promise(() => {})));

    setupServiceInstanceDetails();

    expect(
      await screen.findByRole("region", { name: "Instance-Details-Success" })
    ).toBeInTheDocument();

    await waitFor(() =>
      expect(
        screen.getByRole("button", { name: words("resources.compoundStateSummary.deploy") })
      ).toBeDisabled()
    );
  });

  it("Expert actions - Force State", async () => {
    setupServiceInstanceDetails(true);

    expect(
      await screen.findByRole("region", { name: "Instance-Details-Loading" })
    ).toBeInTheDocument();

    expect(
      await screen.findByRole("region", { name: "Instance-Details-Success" })
    ).toBeInTheDocument();

    const expertDropdown = screen.getByRole("button", {
      name: "Expert-Actions-Toggle",
    });

    await userEvent.click(expertDropdown);

    expect(screen.getAllByRole("menuitem")).toHaveLength(21);

    const stateUp = screen.getByRole("menuitem", { name: "up" });

    await userEvent.click(stateUp);

    const confirmButton = screen.getByRole("button", {
      name: /yes/i,
    });

    const operationsSelect = screen.getByRole("combobox");

    await userEvent.click(operationsSelect);

    const options = screen.getAllByRole("option");

    expect(options).toHaveLength(6);

    await userEvent.selectOptions(operationsSelect, options[1]);

    expect(operationsSelect).toHaveValue("clear candidate");

    await userEvent.click(confirmButton);

    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(screen.queryByTestId("error-toast-expert-state-message")).toBeNull();
  });

  it("Expert actions - Destroy", async () => {
    setupServiceInstanceDetails(true);

    expect(
      await screen.findByRole("region", { name: "Instance-Details-Loading" })
    ).toBeInTheDocument();

    expect(
      await screen.findByRole("region", { name: "Instance-Details-Success" })
    ).toBeInTheDocument();

    const expertDropdown = screen.getByRole("button", {
      name: "Expert-Actions-Toggle",
    });

    await userEvent.click(expertDropdown);

    const destroyAction = screen.getByRole("menuitem", {
      name: /destroy/i,
    });

    await userEvent.click(destroyAction);

    const confirmButton = screen.getByRole("button", {
      name: /yes/i,
    });

    await userEvent.click(confirmButton);

    expect(screen.queryByTestId("error-toast-expert-state-message")).toBeNull();
    await waitFor(() =>
      expect(mockedUsedNavigate).toHaveBeenCalledWith(
        "/lsm/catalog/mobileCore/inventory?env=c85c0a64-ed45-4cba-bdc5-703f65a225f7",
        undefined
      )
    );
  });

  it("Expert actions - Destroy names the service by its web_title in the confirmation", async () => {
    const serviceTitle = Service.EntityAnnotations.valid.web_title;

    server.use(
      http.get(`/lsm/v1/service_catalog/${serviceModel.name}`, () =>
        HttpResponse.json({
          data: { ...serviceModel, entity_annotations: Service.EntityAnnotations.valid },
        })
      )
    );

    setupServiceInstanceDetails(true);

    expect(
      await screen.findByRole("region", { name: "Instance-Details-Success" })
    ).toBeInTheDocument();
    expect(
      await screen.findByRole("heading", {
        level: 1,
        name: words("instanceDetails.page.title")(serviceTitle, instanceName),
      })
    ).toBeVisible();

    await userEvent.click(screen.getByRole("button", { name: "Expert-Actions-Toggle" }));
    await userEvent.click(screen.getByRole("menuitem", { name: /destroy/i }));

    expect(
      within(screen.getByRole("dialog")).getByText(
        words("inventory.destroyInstance.header")(
          instanceData.service_identity_attribute_value ?? instanceData.id,
          serviceTitle
        )
      )
    ).toBeVisible();
  });

  it("Expert actions - collapses the toggle when an action opens its modal", async () => {
    setupServiceInstanceDetails(true);

    expect(
      await screen.findByRole("region", { name: "Instance-Details-Success" })
    ).toBeInTheDocument();

    const expertDropdown = screen.getByRole("button", {
      name: "Expert-Actions-Toggle",
    });

    await userEvent.click(expertDropdown);
    expect(expertDropdown).toHaveAttribute("aria-expanded", "true");

    await userEvent.click(screen.getByRole("menuitem", { name: "up" }));
    expect(screen.getByRole("dialog")).toBeVisible();
    expect(expertDropdown).toHaveAttribute("aria-expanded", "false");

    await userEvent.click(screen.getByRole("button", { name: /no/i }));
    await userEvent.click(expertDropdown);
    expect(expertDropdown).toHaveAttribute("aria-expanded", "true");

    await userEvent.click(screen.getByRole("menuitem", { name: /destroy/i }));
    expect(screen.getByRole("dialog")).toBeVisible();
    expect(expertDropdown).toHaveAttribute("aria-expanded", "false");
  });

  it("Normal Instance Actions Enabled - delete action", async () => {
    setupServiceInstanceDetails();

    expect(
      await screen.findByRole("region", { name: "Instance-Details-Loading" })
    ).toBeInTheDocument();

    expect(
      await screen.findByRole("region", { name: "Instance-Details-Success" })
    ).toBeInTheDocument();

    expect(screen.queryByRole("button", { name: /expert actions/i })).not.toBeInTheDocument();

    const actionDropdown = screen.getByRole("button", {
      name: "Actions-Toggle",
    });

    await userEvent.click(actionDropdown);

    const actions = screen.getAllByRole("menuitem");

    expect(actions).toHaveLength(5);

    actions.forEach((action) => {
      expect(action).toBeEnabled();
    });

    await userEvent.click(screen.getByRole("menuitem", { name: words("delete") }));

    expect(
      screen.getByText(/delete this service and all its resources\? this cannot be undone\.?/i)
    ).toBeVisible();

    const confirmButton = screen.getByRole("button", {
      name: /yes/i,
    });

    await userEvent.click(confirmButton);

    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(screen.queryByTestId("error-toast-expert-state-message")).toBeNull();
  });

  it("Normal Instance Actions - without the composer feature, has no composer link", async () => {
    setupServiceInstanceDetails(false);

    expect(
      await screen.findByRole("region", { name: "Instance-Details-Success" })
    ).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Actions-Toggle" }));

    expect(
      screen.getByRole("menuitem", { name: words("inventory.editInstance.button") })
    ).toBeVisible();
    expect(screen.queryByRole("menuitem", { name: "Edit in Composer" })).not.toBeInTheDocument();
    expect(screen.queryByRole("menuitem", { name: "Show in Composer" })).not.toBeInTheDocument();
  });

  it("Normal Instance Actions - edit and duplicate are links, reachable with the arrow keys", async () => {
    setupServiceInstanceDetails(false);

    expect(
      await screen.findByRole("region", { name: "Instance-Details-Success" })
    ).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Actions-Toggle" }));

    const edit = screen.getByRole("menuitem", { name: words("inventory.editInstance.button") });
    const duplicate = screen.getByRole("menuitem", {
      name: words("inventory.duplicateInstance.button"),
    });

    const instanceUrl = `/lsm/catalog/${instanceData.service_entity}/inventory/${instanceData.id}`;

    expect(edit).toHaveAttribute("href", expect.stringContaining(`${instanceUrl}/edit?env=`));
    expect(duplicate).toHaveAttribute(
      "href",
      expect.stringContaining(`${instanceUrl}/duplicate?env=`)
    );
    expect(within(screen.getByRole("menu")).queryByRole("link")).not.toBeInTheDocument();

    await userEvent.keyboard("{ArrowDown}");

    expect(edit).toHaveFocus();

    await userEvent.keyboard("{ArrowDown}");

    expect(duplicate).toHaveFocus();
  });

  it("Normal Instance Actions Enabled - update state action", async () => {
    setupServiceInstanceDetails();

    expect(
      await screen.findByRole("region", { name: "Instance-Details-Loading" })
    ).toBeInTheDocument();

    expect(
      await screen.findByRole("region", { name: "Instance-Details-Success" })
    ).toBeInTheDocument();

    expect(screen.queryByRole("button", { name: /expert actions/i })).not.toBeInTheDocument();

    const actionDropdown = screen.getByRole("button", {
      name: "Actions-Toggle",
    });

    await userEvent.click(actionDropdown);

    const updateStartState = screen.getByRole("menuitem", {
      name: /update_start/i,
    });

    await userEvent.click(updateStartState);

    const confirmButton = screen.getByRole("button", {
      name: /yes/i,
    });

    expect(
      screen.getByText(/apply the updated attributes to the running service\?/i)
    ).toBeVisible();

    await userEvent.click(confirmButton);

    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(screen.queryByTestId("error-toast-expert-state-message")).toBeNull();
  });

  it("Normal Instance Actions Enabled - set-state transfer with web_button_* annotations (issue #7093)", async () => {
    setupServiceInstanceDetails();

    expect(
      await screen.findByRole("region", { name: "Instance-Details-Success" })
    ).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Actions-Toggle" }));

    const pushSettings = screen.getByRole("menuitem", { name: "Push settings" });

    expect(pushSettings).toBeVisible();
    expect(pushSettings).toContainElement(screen.getByTestId("FaSlidersH"));

    expect(pushSettings.closest("li")).not.toHaveClass("pf-m-danger");

    await userEvent.click(pushSettings);

    expect(screen.getByText(/push the current settings to the running service\?/i)).toBeVisible();

    await userEvent.click(screen.getByRole("button", { name: /no/i }));
  });

  it("Normal Instance Actions Enabled - web_advanced_state moves a transfer into the Advanced flyout menu", async () => {
    server.use(
      http.get("/lsm/v1/service_catalog/mobileCore", () => {
        return HttpResponse.json({
          data: {
            ...serviceModel,
            lifecycle: {
              ...serviceModel.lifecycle,
              transfers: [
                ...serviceModel.lifecycle.transfers,
                {
                  source: "up",
                  target: "maintenance",
                  error: null,
                  on_update: false,
                  on_delete: false,
                  api_set_state: true,
                  resource_based: false,
                  auto: false,
                  validate: false,
                  config_name: null,
                  description: "up to maintenance",
                  target_operation: null,
                  error_operation: null,
                  annotations: {
                    web_button_label: "Enter maintenance mode",
                    web_advanced_state: true,
                  },
                },
              ],
            },
          },
        });
      })
    );

    setupServiceInstanceDetails();

    expect(
      await screen.findByRole("region", { name: "Instance-Details-Success" })
    ).toBeInTheDocument();

    const actionDropdown = screen.getByRole("button", { name: "Actions-Toggle" });

    await userEvent.click(actionDropdown);

    expect(
      screen.queryByRole("menuitem", { name: "Enter maintenance mode" })
    ).not.toBeInTheDocument();

    const advancedToggle = screen.getByRole("button", { name: "Advanced" });

    expect(advancedToggle).toHaveAttribute("aria-expanded", "false");

    await userEvent.click(advancedToggle);

    expect(advancedToggle).toHaveAttribute("aria-expanded", "true");
    expect(actionDropdown).toHaveAttribute("aria-expanded", "true");

    const maintenanceItem = screen.getByRole("menuitem", { name: "Enter maintenance mode" });

    await userEvent.click(maintenanceItem);

    expect(screen.getByRole("dialog")).toBeVisible();
    expect(actionDropdown).toHaveAttribute("aria-expanded", "false");

    await userEvent.click(screen.getByRole("button", { name: /yes/i }));

    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });

  it("Normal Instance Actions - sends the user provided message on state transfer", async () => {
    let capturedBody: Record<string, unknown> | null = null;

    server.use(
      http.post("/lsm/v1/service_inventory/mobileCore/1d96a1ab/state", async ({ request }) => {
        capturedBody = (await request.json()) as Record<string, unknown>;

        return HttpResponse.json({ status: 200 });
      })
    );

    setupServiceInstanceDetails();

    expect(
      await screen.findByRole("region", { name: "Instance-Details-Success" })
    ).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Actions-Toggle" }));
    await userEvent.click(screen.getByRole("menuitem", { name: /update_start/i }));

    const messageField = screen.getByLabelText("state-transfer-message-input");

    expect(messageField).toHaveValue(words("instanceDetails.API.message.update")(null));

    await userEvent.clear(messageField);
    await userEvent.type(messageField, "Custom transfer reason");

    await userEvent.click(screen.getByRole("button", { name: /yes/i }));

    await waitFor(() => expect(capturedBody).not.toBeNull());

    expect(capturedBody).toEqual({
      message: "Custom transfer reason",
      current_version: instanceData.version,
      target_state: "update_start",
    });
  });

  it("Normal Instance Actions - refetches the instance and its history right after a state transfer", async () => {
    let instanceRequests = 0;
    let logRequests = 0;

    server.use(
      http.get("/lsm/v1/service_inventory/mobileCore/1d96a1ab", () => {
        instanceRequests++;

        return HttpResponse.json({ data: instanceData });
      }),
      http.get("/lsm/v1/service_inventory/mobileCore/1d96a1ab/log", () => {
        logRequests++;

        return HttpResponse.json(logsResponse);
      })
    );

    setupServiceInstanceDetails();

    expect(
      await screen.findByRole("region", { name: "Instance-Details-Success" })
    ).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Actions-Toggle" }));
    await userEvent.click(screen.getByRole("menuitem", { name: /update_start/i }));

    const instanceRequestsBefore = instanceRequests;
    const logRequestsBefore = logRequests;

    await userEvent.click(screen.getByRole("button", { name: /yes/i }));

    await waitFor(() => expect(instanceRequests).toBeGreaterThan(instanceRequestsBefore));
    await waitFor(() => expect(logRequests).toBeGreaterThan(logRequestsBefore));
  });

  it("Expert actions - sends the user provided message on force state", async () => {
    let capturedBody: Record<string, unknown> | null = null;

    server.use(
      http.post(
        "/lsm/v1/service_inventory/mobileCore/1d96a1ab/expert/state",
        async ({ request }) => {
          capturedBody = (await request.json()) as Record<string, unknown>;

          return HttpResponse.json({ status: 200 });
        }
      )
    );

    setupServiceInstanceDetails(true);

    expect(
      await screen.findByRole("region", { name: "Instance-Details-Success" })
    ).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Expert-Actions-Toggle" }));
    await userEvent.click(screen.getByRole("menuitem", { name: "up" }));

    const messageField = screen.getByLabelText("expert-state-transfer-message-input");

    expect(messageField).toHaveValue(words("instanceDetails.API.message.update")(null));

    await userEvent.clear(messageField);
    await userEvent.type(messageField, "Forcing back up");

    await userEvent.selectOptions(screen.getByRole("combobox"), "clear candidate");

    await userEvent.click(screen.getByRole("button", { name: /yes/i }));

    await waitFor(() => expect(capturedBody).not.toBeNull());

    expect(capturedBody).toEqual({
      message: "Forcing back up",
      current_version: instanceData.version,
      target_state: "up",
      operation: "clear candidate",
    });
  });
});

describe("Page Actions - Failed", () => {
  const server = serverFailedActions;

  beforeAll(() => server.listen());

  afterEach(() => {
    server.resetHandlers();
    vi.clearAllMocks();
  });

  afterAll(() => server.close());

  it("Expert actions - Force State", async () => {
    setupServiceInstanceDetails(true);

    expect(
      await screen.findByRole("region", { name: "Instance-Details-Loading" })
    ).toBeInTheDocument();

    expect(
      await screen.findByRole("region", { name: "Instance-Details-Success" })
    ).toBeInTheDocument();

    const expertDropdown = screen.getByRole("button", {
      name: "Expert-Actions-Toggle",
    });

    await userEvent.click(expertDropdown);

    expect(screen.getAllByRole("menuitem")).toHaveLength(21);

    const stateUp = screen.getByRole("menuitem", { name: "up" });

    await userEvent.click(stateUp);

    const confirmButton = screen.getByRole("button", {
      name: /yes/i,
    });

    const operationsSelect = screen.getByRole("combobox");

    await userEvent.click(operationsSelect);

    const options = screen.getAllByRole("option");

    expect(options).toHaveLength(6);

    await userEvent.selectOptions(operationsSelect, options[1]);

    expect(operationsSelect).toHaveValue("clear candidate");

    await userEvent.click(confirmButton);

    expect(screen.getByRole("dialog")).toBeVisible();
    const errorToast = screen.getByTestId("error-toast-actions-error-message");

    expect(errorToast).toBeVisible();
  });

  it("Expert actions - Destroy", async () => {
    setupServiceInstanceDetails(true);

    expect(
      await screen.findByRole("region", { name: "Instance-Details-Loading" })
    ).toBeInTheDocument();

    expect(
      await screen.findByRole("region", { name: "Instance-Details-Success" })
    ).toBeInTheDocument();

    const expertDropdown = screen.getByRole("button", {
      name: "Expert-Actions-Toggle",
    });

    await userEvent.click(expertDropdown);

    const destroyAction = screen.getByRole("menuitem", {
      name: /destroy/i,
    });

    await userEvent.click(destroyAction);

    const confirmButton = screen.getByRole("button", {
      name: /yes/i,
    });

    await userEvent.click(confirmButton);

    expect(screen.getByRole("dialog")).toBeVisible();
    const errorToast = screen.getByTestId("error-toast-actions-error-message");

    expect(errorToast).toBeVisible();

    await waitFor(() => expect(mockedUsedNavigate).not.toHaveBeenCalled());
  });

  it("Normal Instance Actions Enabled - delete action", async () => {
    setupServiceInstanceDetails();

    expect(
      await screen.findByRole("region", { name: "Instance-Details-Loading" })
    ).toBeInTheDocument();

    expect(
      await screen.findByRole("region", { name: "Instance-Details-Success" })
    ).toBeInTheDocument();

    expect(screen.queryByRole("button", { name: /expert actions/i })).not.toBeInTheDocument();

    const actionDropdown = screen.getByRole("button", {
      name: "Actions-Toggle",
    });

    await userEvent.click(actionDropdown);

    const actions = screen.getAllByRole("menuitem");

    expect(actions).toHaveLength(5);

    actions.forEach((action) => {
      expect(action).toBeEnabled();
    });

    await userEvent.click(screen.getByRole("menuitem", { name: words("delete") }));

    expect(
      screen.getByText(/delete this service and all its resources\? this cannot be undone\.?/i)
    ).toBeVisible();

    const confirmButton = screen.getByRole("button", {
      name: /yes/i,
    });

    await userEvent.click(confirmButton);

    const errorToast = await screen.findByTestId("error-toast-actions-error-message");

    expect(screen.getByRole("dialog")).toBeVisible();

    expect(errorToast).toBeVisible();
  });

  it("Normal Instance Actions Enabled - update state action", async () => {
    setupServiceInstanceDetails();

    expect(
      await screen.findByRole("region", { name: "Instance-Details-Loading" })
    ).toBeInTheDocument();

    expect(
      await screen.findByRole("region", { name: "Instance-Details-Success" })
    ).toBeInTheDocument();

    expect(screen.queryByRole("button", { name: /expert actions/i })).not.toBeInTheDocument();

    const actionDropdown = screen.getByRole("button", {
      name: "Actions-Toggle",
    });

    await userEvent.click(actionDropdown);

    const updateStartState = screen.getByRole("menuitem", {
      name: /update_start/i,
    });

    await userEvent.click(updateStartState);

    const confirmButton = screen.getByRole("button", {
      name: /yes/i,
    });

    expect(
      screen.getByText(/apply the updated attributes to the running service\?/i)
    ).toBeVisible();

    await userEvent.click(confirmButton);

    const errorToast = screen.getByTestId("error-toast-actions-error-message");

    expect(errorToast).toBeVisible();
  });
});
