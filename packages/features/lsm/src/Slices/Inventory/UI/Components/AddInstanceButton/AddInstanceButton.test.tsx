import { screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { FeatureModule, getFeatureRoutes, words } from "@inmanta/web-console-core";
import { lsmFeature } from "@inmanta/web-console-feature-lsm";
import { renderWithProviders } from "@inmanta/web-console-test-utils/Utils/renderWithProviders";
import { AddInstanceButton } from "./AddInstanceButton";

const addInComposer: FeatureModule = {
  id: "add-in-composer",
  version: "1",
  routes: [],
  contributions: {
    "inventory.addInstance.actions": [
      {
        id: "add-instance-composer-button",
        getLabel: () => "Add in Composer",
        icon: () => null,
        getUrl: () => "/composer/add",
      },
    ],
  },
};

const setup = (features: FeatureModule[]) =>
  renderWithProviders(<AddInstanceButton serviceName="mobileCore" />, {
    features,
    routes: getFeatureRoutes([lsmFeature]),
  });

describe("AddInstanceButton", () => {
  test("GIVEN other ways to add an instance THEN the split action and the menu items are links", async () => {
    setup([lsmFeature, addInComposer]);

    const addLink = screen.getByRole("link", { name: words("inventory.addInstance.button") });

    expect(addLink).toHaveAttribute("href", "/lsm/catalog/mobileCore/inventory/add?env=aaa");
    expect(addLink.querySelector("a, button")).toBeNull();

    await userEvent.tab();

    expect(addLink).toHaveFocus();

    await userEvent.tab();

    const toggle = screen.getByRole("button", { name: "AddInstanceToggle" });

    expect(toggle).toHaveFocus();

    await userEvent.click(toggle);
    await userEvent.keyboard("{ArrowDown}");

    const composerItem = screen.getByRole("menuitem", { name: "Add in Composer" });

    expect(composerItem).toHaveAttribute("href", "/composer/add?env=aaa");
    expect(composerItem).toHaveFocus();
  });

  test("GIVEN no other ways to add an instance THEN shows one link", () => {
    setup([lsmFeature]);

    expect(screen.queryByRole("button", { name: "AddInstanceToggle" })).not.toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: words("inventory.addInstance.button") })
    ).toHaveAttribute("href", "/lsm/catalog/mobileCore/inventory/add?env=aaa");
  });
});
