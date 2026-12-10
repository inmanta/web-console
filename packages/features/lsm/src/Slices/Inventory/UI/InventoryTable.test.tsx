import React from "react";
import { useLocation } from "react-router";
import { screen, waitFor, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import {
  ServiceInstanceModelWithTargetStates,
  ServiceModel,
  TransferModel,
  words,
} from "@inmanta/web-console-core";
import { lsmFeature } from "@inmanta/web-console-feature-lsm";
import { Service, EnvironmentDetails, ServiceInstance } from "@inmanta/web-console-test-utils";
import { renderWithProviders } from "@inmanta/web-console-test-utils/Utils/renderWithProviders";
import { setupTestServer } from "@inmanta/web-console-test-utils/Utils/setupTestServer";
import { InventoryTable } from "./InventoryTable";

const dummySetter = () => {
  return;
};

const instance: ServiceInstanceModelWithTargetStates = {
  ...ServiceInstance.a,
  service_entity: Service.withIdentity.name,
  service_identity_attribute_value: "instance1",
};

const transferFromInstanceState: TransferModel = {
  source: instance.state,
  target: "up",
  error: null,
  on_update: true,
  on_delete: true,
  api_set_state: false,
  resource_based: false,
  auto: false,
  validate: false,
  config_name: null,
  description: "update or delete",
  target_operation: null,
  error_operation: null,
};

/**
 * Builds the service of the table: it has a service identity, and its instance can be updated and
 * deleted from the instance's state.
 */
const serviceWithTransfer = (
  transfer: TransferModel = transferFromInstanceState
): ServiceModel => ({
  ...Service.withIdentity,
  lifecycle: { ...Service.withIdentity.lifecycle, transfers: [transfer] },
});

/**
 * Shows the current path and search, to assert where a click navigated to.
 */
const LocationDisplay: React.FC = () => {
  const { pathname, search } = useLocation();

  return <div data-testid="location">{`${pathname}${search}`}</div>;
};

/**
 * Options for rendering the inventory table in a test.
 */
interface SetupOptions {
  expertMode?: boolean;
  setSortFn?: (props) => void;

  /** The urls the router starts with, the last one being the current url. */
  initialEntries?: string[];

  /** The service of the table. Defaults to `serviceWithTransfer()`. */
  service?: ServiceModel;
}

function setup({
  expertMode = false,
  setSortFn = dummySetter,
  initialEntries,
  service = serviceWithTransfer(),
}: SetupOptions = {}) {
  return renderWithProviders(
    <>
      <LocationDisplay />
      <InventoryTable
        instances={[instance]}
        service={service}
        setSort={setSortFn}
        sort={{ name: "created_at", order: "desc" }}
      />
    </>,
    {
      initialEntries,
      features: [lsmFeature],
      env: {
        ...EnvironmentDetails.env,
        settings: { ...EnvironmentDetails.env.settings, enable_lsm_expert_mode: expertMode },
      },
    }
  );
}

test("ServiceInventory shows service identity if it's defined", async () => {
  setup();

  expect(
    await screen.findByText(Service.withIdentity.service_identity_display_name as string)
  ).toBeVisible();

  expect(
    await screen.findByText(instance.service_identity_attribute_value as string)
  ).toBeVisible();
});

test("ServiceInventory shows sorting buttons for sortable columns", async () => {
  setup();
  expect(await screen.findByRole("button", { name: /state/i })).toBeVisible();
  expect(await screen.findByRole("button", { name: /created/i })).toBeVisible();
  expect(await screen.findByRole("button", { name: /updated/i })).toBeVisible();
  expect(screen.queryByRole("button", { name: /attributes/i })).not.toBeInTheDocument();
});

test("ServiceInventory sets sorting parameters correctly on click", async () => {
  let sort;
  setup({ setSortFn: (value) => (sort = value) });
  const stateButton = await screen.findByRole("button", { name: /state/i });

  expect(stateButton).toBeVisible();

  await userEvent.click(stateButton);

  expect(sort.name).toEqual("state");
  expect(sort.order).toEqual("asc");
});

describe("Deployment progress bar", () => {
  const instanceDetailsPath = `/lsm/catalog/${Service.withIdentity.name}/inventory/${instance.service_identity_attribute_value}/${instance.id}/details`;

  it("opens the Resources tab of the instance details and keeps the env", async () => {
    setup({ initialEntries: ["/?env=aaa"] });

    await userEvent.click(await screen.findByLabelText("deploy-progress"));

    expect(screen.getByTestId("location").textContent).toBe(
      `${instanceDetailsPath}?env=aaa&state.InstanceDetails.tab=Resources`
    );
  });

  it("opens the Resources tab when the url has no search", async () => {
    setup({ initialEntries: ["/"] });

    await userEvent.click(await screen.findByLabelText("deploy-progress"));

    expect(screen.getByTestId("location").textContent).toBe(
      `${instanceDetailsPath}?state.InstanceDetails.tab=Resources`
    );
  });
});

describe("Actions", () => {
  it("Should have 4 options in total", async () => {
    setup();

    const menuToggle = await screen.findByRole("button", {
      name: "row actions toggle",
    });

    await userEvent.click(menuToggle);

    const options = await screen.findAllByRole("menuitem");

    // The composer adds two more; see appInventoryComposer.test.tsx.
    expect(options).toHaveLength(4);
    expect(
      screen.queryByRole("menuitem", { name: words("inventory.destroyInstance.button") })
    ).not.toBeInTheDocument();
  });

  it("Moves the focus back to the row's toggle when an action's modal closes", async () => {
    setup();

    const toggle = await screen.findByRole("button", { name: "row actions toggle" });

    await userEvent.click(toggle);
    await userEvent.click(await screen.findByRole("menuitem", { name: words("delete") }));
    await userEvent.click(await screen.findByRole("button", { name: words("no") }));

    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(toggle).toHaveFocus();
  });

  it("Offers Destroy in expert mode", async () => {
    setup({ expertMode: true });

    await userEvent.click(await screen.findByRole("button", { name: "row actions toggle" }));

    expect(
      await screen.findByRole("menuitem", { name: words("inventory.destroyInstance.button") })
    ).toBeEnabled();
  });

  describe("Delete", () => {
    let deletedUrl: string | undefined;
    const server = setupTestServer(
      http.delete("/lsm/v1/service_inventory/:service/:id", ({ request }) => {
        deletedUrl = request.url;

        return new HttpResponse(null, { status: 200 });
      })
    );

    beforeAll(() => server.listen());
    afterAll(() => server.close());

    it("asks for confirmation, then deletes the instance of the row", async () => {
      setup();

      await userEvent.click(await screen.findByRole("button", { name: "row actions toggle" }));
      await userEvent.click(await screen.findByRole("menuitem", { name: words("delete") }));

      const dialog = await screen.findByRole("dialog");

      expect(
        within(dialog).getByText(
          words("inventory.deleteInstance.header")(
            instance.service_identity_attribute_value as string,
            Service.withIdentity.name
          )
        )
      ).toBeVisible();

      await userEvent.click(within(dialog).getByRole("button", { name: words("yes") }));

      await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
      expect(deletedUrl).toContain(
        `/lsm/v1/service_inventory/${Service.withIdentity.name}/${instance.id}?current_version=${instance.version}`
      );
    });

    it("shows the on_delete transfer's web_confirm instead of the default prompt", async () => {
      setup({
        service: serviceWithTransfer({
          ...transferFromInstanceState,
          annotations: { web_confirm: "Really remove this service?" },
        }),
      });

      await userEvent.click(await screen.findByRole("button", { name: "row actions toggle" }));
      await userEvent.click(await screen.findByRole("menuitem", { name: words("delete") }));

      const dialog = await screen.findByRole("dialog");

      expect(within(dialog).getByText("Really remove this service?")).toBeVisible();
      expect(
        within(dialog).queryByText(
          words("inventory.deleteInstance.header")(
            instance.service_identity_attribute_value as string,
            Service.withIdentity.name
          )
        )
      ).not.toBeInTheDocument();

      await userEvent.click(within(dialog).getByRole("button", { name: words("no") }));
    });
  });
});
