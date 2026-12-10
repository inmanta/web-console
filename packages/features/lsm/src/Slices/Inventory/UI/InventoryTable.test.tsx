import React from "react";
import { useLocation } from "react-router";
import { screen, waitFor, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { words } from "@inmanta/web-console-core";
import { lsmFeature } from "@inmanta/web-console-feature-lsm";
import { Row, Service, EnvironmentDetails } from "@inmanta/web-console-test-utils";
import { renderWithProviders } from "@inmanta/web-console-test-utils/Utils/renderWithProviders";
import { setupTestServer } from "@inmanta/web-console-test-utils/Utils/setupTestServer";
import { InventoryTable } from "./InventoryTable";
import { createInventoryTablePresenter } from "./Presenters";

const dummySetter = () => {
  return;
};

const tablePresenterWithIdentity = () => createInventoryTablePresenter("service_id", "Service ID");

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

  /** The rows of the table. Defaults to `Row.a`. */
  rows?: (typeof Row.a)[];
}

function setup({
  expertMode = false,
  setSortFn = dummySetter,
  initialEntries,
  rows = [Row.a],
}: SetupOptions = {}) {
  renderWithProviders(
    <>
      <LocationDisplay />
      <InventoryTable
        rows={rows}
        tablePresenter={tablePresenterWithIdentity()}
        service={Service.withIdentity}
        setSort={setSortFn}
        sort={{ name: "created_at", order: "desc" }}
      />
    </>,
    {
      features: [lsmFeature],
      env: {
        ...EnvironmentDetails.env,
        settings: { ...EnvironmentDetails.env.settings, enable_lsm_expert_mode: expertMode },
      },
      initialEntries,
    }
  );
}

test("ServiceInventory shows service identity if it's defined", async () => {
  setup();

  expect(await screen.findByText("Service ID")).toBeVisible();

  expect(await screen.findByText("instance1")).toBeVisible();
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
  const instanceDetailsPath = `/lsm/catalog/${Service.withIdentity.name}/inventory/${Row.a.serviceIdentityValue}/${Row.a.id.full}/details`;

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
            Row.a.serviceIdentityValue as string,
            Service.withIdentity.name
          )
        )
      ).toBeVisible();

      await userEvent.click(within(dialog).getByRole("button", { name: words("yes") }));

      await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
      expect(deletedUrl).toContain(
        `/lsm/v1/service_inventory/${Service.withIdentity.name}/${Row.a.id.full}?current_version=${Row.a.version}`
      );
    });

    it("shows the on_delete transfer's web_confirm instead of the default prompt", async () => {
      setup({ rows: [{ ...Row.a, deleteWebConfirm: "Really remove this service?" }] });

      await userEvent.click(await screen.findByRole("button", { name: "row actions toggle" }));
      await userEvent.click(await screen.findByRole("menuitem", { name: words("delete") }));

      const dialog = await screen.findByRole("dialog");

      expect(within(dialog).getByText("Really remove this service?")).toBeVisible();
      expect(
        within(dialog).queryByText(
          words("inventory.deleteInstance.header")(
            Row.a.serviceIdentityValue as string,
            Service.withIdentity.name
          )
        )
      ).not.toBeInTheDocument();

      await userEvent.click(within(dialog).getByRole("button", { name: words("no") }));
    });
  });
});
