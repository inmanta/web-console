import { screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { getFeatureRoutes, words } from "@inmanta/web-console-core";
import { lsmFeature } from "@inmanta/web-console-feature-lsm";
import { renderWithProviders } from "@inmanta/web-console-test-utils/Utils/renderWithProviders";
import { RowActions } from "./RowActions";

const setup = (diagnoseDisabled = false) =>
  renderWithProviders(
    <RowActions
      instanceId="instance-1"
      serviceIdentityValue={undefined}
      serviceName="mobileCore"
      serviceTitle="Mobile Core"
      editDisabled={false}
      deleteDisabled={false}
      diagnoseDisabled={diagnoseDisabled}
      instanceVersion={3}
    />,
    { features: [lsmFeature], routes: getFeatureRoutes([lsmFeature]) }
  );

describe("RowActions", () => {
  test("GIVEN the open menu THEN the items that navigate are links, reachable with the arrow keys", async () => {
    setup();

    await userEvent.click(screen.getByRole("button", { name: "row actions toggle" }));

    const diagnose = screen.getByRole("menuitem", {
      name: words("inventory.statustab.diagnose"),
    });
    const edit = screen.getByRole("menuitem", { name: words("inventory.editInstance.button") });
    const duplicate = screen.getByRole("menuitem", {
      name: words("inventory.duplicateInstance.button"),
    });

    expect(diagnose).toHaveAttribute(
      "href",
      "/lsm/catalog/mobileCore/inventory/instance-1/diagnose?env=aaa"
    );
    expect(edit).toHaveAttribute(
      "href",
      "/lsm/catalog/mobileCore/inventory/instance-1/edit?env=aaa"
    );
    expect(duplicate).toHaveAttribute(
      "href",
      "/lsm/catalog/mobileCore/inventory/instance-1/duplicate?env=aaa"
    );
    expect(screen.queryByRole("link")).not.toBeInTheDocument();

    await userEvent.keyboard("{ArrowDown}");

    expect(diagnose).toHaveFocus();

    await userEvent.keyboard("{ArrowDown}");

    expect(edit).toHaveFocus();

    await userEvent.keyboard("{ArrowDown}");

    expect(duplicate).toHaveFocus();
  });

  test("GIVEN diagnose is disabled THEN its item has no link", async () => {
    setup(true);

    await userEvent.click(screen.getByRole("button", { name: "row actions toggle" }));

    const diagnose = screen.getByRole("menuitem", {
      name: words("inventory.statustab.diagnose"),
    });

    expect(diagnose).toBeDisabled();
    expect(diagnose).not.toHaveAttribute("href");
  });
});
