import { act } from "react";
import { screen, within } from "@testing-library/react";
import { axe } from "jest-axe";
import { FeatureModule, RouteFactory, words } from "@inmanta/web-console-core";
import { environmentFeature } from "@inmanta/web-console-feature-environment";
import * as Dashboard from "@inmanta/web-console-feature-environment/Slices/Dashboard/Core/Route";
import { resourceManagerFeature } from "@inmanta/web-console-feature-resource-manager";
import * as Agents from "@inmanta/web-console-feature-resource-manager/Slices/Agents/Core/Route";
import * as Resources from "@inmanta/web-console-feature-resource-manager/Slices/Resources/Core/Route";
import { Navigation } from "@inmanta/web-console-shell/Components/Sidebar/Navigation/Navigation";
// Loads the shell's words (the navigation group labels) into WordsRegistry for this test.
import type {} from "@inmanta/web-console-shell/messages";
import { MockOrchestratorProvider } from "@inmanta/web-console-test-utils";
import { renderWithProviders } from "@inmanta/web-console-test-utils/Utils/renderWithProviders";
import { app } from "./app";

function setup(
  initialEntries?: string[],
  isCompiling: boolean = false,
  routes?: RouteFactory[],
  features?: FeatureModule[]
) {
  return renderWithProviders(<Navigation environment="env" />, {
    initialEntries,
    isCompiling,
    routes,
    features: features ?? app.features,
  });
}

describe("Navigation", () => {
  afterAll(() => {
    vi.clearAllMocks();
  });

  test("GIVEN Navigation THEN it should be accessible", async () => {
    const { container } = setup();

    await act(async () => {
      expect(await axe(container)).toHaveNoViolations();
    });
  });

  test("GIVEN Navigation WHEN lsm enabled THEN shows all navigation items", () => {
    setup();

    const navigation = screen.getByRole("navigation", { name: "Global" });

    expect(navigation).toBeVisible();
    expect(within(navigation).getAllByRole("region").length).toEqual(4);
    expect(
      within(navigation).getByRole("region", {
        name: words("navigation.environment"),
      })
    ).toBeVisible();

    expect(
      within(navigation).getByRole("region", {
        name: words("navigation.lifecycleServiceManager"),
      })
    ).toBeVisible();

    expect(
      within(navigation).getByRole("region", {
        name: words("navigation.orchestrationEngine"),
      })
    ).toBeVisible();

    expect(
      within(navigation).getByRole("region", {
        name: words("navigation.resourceManager"),
      })
    ).toBeVisible();
  });

  test("GIVEN Navigation WHEN only some routes are registered THEN only shows links to those routes", () => {
    setup(undefined, false, [Dashboard.route, Resources.route, Agents.route]);

    const navigation = screen.getByRole("navigation", { name: "Global" });

    expect(within(navigation).getAllByRole("region")).toHaveLength(2);
    expect(
      within(navigation).getByRole("region", { name: words("navigation.environment") })
    ).toBeVisible();
    expect(
      within(navigation).getByRole("region", { name: words("navigation.resourceManager") })
    ).toBeVisible();
    expect(
      within(navigation)
        .getAllByRole("link")
        .map((link) => link.textContent)
    ).toEqual(["Dashboard", "Resources", "Agents"]);
  });

  test("GIVEN Navigation WHEN a feature is left out THEN its links are not shown", () => {
    setup(undefined, false, undefined, [environmentFeature]);

    const navigation = screen.getByRole("navigation", { name: "Global" });

    expect(within(navigation).getAllByRole("region")).toHaveLength(1);
    expect(
      within(navigation)
        .getAllByRole("link")
        .map((link) => link.textContent)
    ).toEqual(["Dashboard", "Settings"]);
  });

  test("GIVEN Navigation WHEN the license feature of a feature is not enabled THEN its links are not shown", () => {
    vi.spyOn(MockOrchestratorProvider.prototype, "isLicencedFeatureEnabled").mockImplementation(
      (feature) => feature !== "ui.ui"
    );

    setup(undefined, false, undefined, [
      environmentFeature,
      { ...resourceManagerFeature, licensedFeature: "ui.ui" },
    ]);

    const navigation = screen.getByRole("navigation", { name: "Global" });

    expect(
      within(navigation).queryByRole("region", { name: words("navigation.resourceManager") })
    ).not.toBeInTheDocument();
    expect(
      within(navigation)
        .getAllByRole("link")
        .map((link) => link.textContent)
    ).toEqual(["Dashboard", "Settings"]);

    vi.mocked(MockOrchestratorProvider.prototype.isLicencedFeatureEnabled).mockRestore();
  });

  test("GIVEN Navigation WHEN no features enabled THEN no extra features are not shown", () => {
    vi.spyOn(MockOrchestratorProvider.prototype, "isLsmEnabled").mockReturnValue(false);
    vi.spyOn(MockOrchestratorProvider.prototype, "isOrderViewEnabled").mockReturnValue(false);
    vi.spyOn(MockOrchestratorProvider.prototype, "isResourceDiscoveryEnabled").mockReturnValue(
      false
    );

    setup();

    const navigation = screen.getByRole("navigation", { name: "Global" });

    expect(navigation).toBeVisible();
    expect(within(navigation).getAllByRole("region").length).toEqual(3);

    const links = within(navigation).getAllByRole("link", {
      name: "Sidebar-Navigation-Item",
    });

    // no lsm
    expect(
      within(navigation).queryByRole("region", {
        name: words("navigation.lifecycleServiceManager"),
      })
    ).not.toBeInTheDocument();

    // no orderView
    expect(links.find((item) => item.textContent === "Orders")).toBeUndefined();

    // no resourceDiscovery
    expect(links.find((item) => item.textContent === "Discovered Resources")).toBeUndefined();
  });

  test("GIVEN Navigation WHEN all features are enabled THEN all extra features are shown", () => {
    vi.spyOn(MockOrchestratorProvider.prototype, "isLsmEnabled").mockReturnValue(true);
    vi.spyOn(MockOrchestratorProvider.prototype, "isOrderViewEnabled").mockReturnValue(true);
    vi.spyOn(MockOrchestratorProvider.prototype, "isResourceDiscoveryEnabled").mockReturnValue(
      true
    );

    setup();

    const navigation = screen.getByRole("navigation", { name: "Global" });

    expect(navigation).toBeVisible();
    expect(within(navigation).getAllByRole("region").length).toEqual(4);

    const links = within(navigation).getAllByRole("link", {
      name: "Sidebar-Navigation-Item",
    });

    // lsm
    expect(
      within(navigation).getByRole("region", {
        name: words("navigation.lifecycleServiceManager"),
      })
    ).toBeInTheDocument();

    // has orderView
    expect(links.find((item) => item.textContent === "Orders")).toBeInTheDocument();

    // has resourceDiscovery
    expect(links.find((item) => item.textContent === "Discovered Resources")).toBeInTheDocument();
  });

  test("GIVEN Navigation WHEN on 'Service Catalog' THEN 'Service Catalog' is highlighted", () => {
    setup(["/lsm/catalog"]);

    const navigation = screen.getByRole("navigation", { name: "Global" });
    const links = within(navigation).getAllByRole("link", {
      name: "Sidebar-Navigation-Item",
    });

    const link = links.find((item) => item.textContent === "Service Catalog");

    // Check for aria-current attribute which indicates active state
    expect(link).toHaveAttribute("aria-current", "page");
  });

  test("GIVEN Navigation WHEN Compilation Reports are not pending THEN 'Compile Reports' Indication does not exist", async () => {
    setup(["/lsm/catalog"]);

    const Indication = screen.queryByLabelText("CompileReportsIndication");

    expect(Indication).toBeNull();
  });

  test("GIVEN Navigation WHEN Compilation Reports are pending THEN 'Compile Reports' Indication is visible", async () => {
    setup(["/lsm/catalog"], true);

    const Indication = await screen.findByLabelText("CompileReportsIndication");

    expect(Indication).toBeVisible();
  });

  describe("Navigation isActive functionality", () => {
    test("GIVEN Navigation WHEN on exact route match THEN navigation item is active", () => {
      setup(["/lsm/catalog"]);

      const navigation = screen.getByRole("navigation", { name: "Global" });
      const links = within(navigation).getAllByRole("link", {
        name: "Sidebar-Navigation-Item",
      });

      const serviceCatalogLink = links.find((item) => item.textContent === "Service Catalog");
      const navItem =
        serviceCatalogLink?.closest("[data-pf-v6-c-nav__item]") ||
        serviceCatalogLink?.parentElement;

      expect(navItem).toHaveClass("pf-m-current");
    });

    test("GIVEN Navigation WHEN on sub-route THEN parent navigation item is active", () => {
      setup(["/lsm/catalog/details/123"]);

      const navigation = screen.getByRole("navigation", { name: "Global" });
      const links = within(navigation).getAllByRole("link", {
        name: "Sidebar-Navigation-Item",
      });

      const serviceCatalogLink = links.find((item) => item.textContent === "Service Catalog");
      const navItem =
        serviceCatalogLink?.closest("[data-pf-v6-c-nav__item]") ||
        serviceCatalogLink?.parentElement;

      expect(navItem).toHaveClass("pf-m-current");
    });

    test("GIVEN Navigation WHEN on different route THEN navigation items are not active", () => {
      setup(["/different/route"]);

      const navigation = screen.getByRole("navigation", { name: "Global" });
      const links = within(navigation).getAllByRole("link", {
        name: "Sidebar-Navigation-Item",
      });

      const serviceCatalogLink = links.find((item) => item.textContent === "Service Catalog");
      const navItem =
        serviceCatalogLink?.closest("[data-pf-v6-c-nav__item]") ||
        serviceCatalogLink?.parentElement;

      expect(navItem).not.toHaveClass("pf-m-current");
    });

    test("GIVEN Navigation WHEN route has query parameters THEN navigation item is still active", () => {
      setup(["/lsm/catalog?env=test&filter=active"]);

      const navigation = screen.getByRole("navigation", { name: "Global" });
      const links = within(navigation).getAllByRole("link", {
        name: "Sidebar-Navigation-Item",
      });

      const serviceCatalogLink = links.find((item) => item.textContent === "Service Catalog");
      const navItem =
        serviceCatalogLink?.closest("[data-pf-v6-c-nav__item]") ||
        serviceCatalogLink?.parentElement;

      expect(navItem).toHaveClass("pf-m-current");
    });

    test("GIVEN Navigation WHEN route has hash fragment THEN navigation item is still active", () => {
      setup(["/lsm/catalog#section1"]);

      const navigation = screen.getByRole("navigation", { name: "Global" });
      const links = within(navigation).getAllByRole("link", {
        name: "Sidebar-Navigation-Item",
      });

      const serviceCatalogLink = links.find((item) => item.textContent === "Service Catalog");
      const navItem =
        serviceCatalogLink?.closest("[data-pf-v6-c-nav__item]") ||
        serviceCatalogLink?.parentElement;

      expect(navItem).toHaveClass("pf-m-current");
    });

    test("GIVEN Navigation WHEN on root path THEN no navigation items are active", () => {
      setup(["/"]);

      const navigation = screen.getByRole("navigation", { name: "Global" });
      const navItems = within(navigation).queryAllByRole("button", { name: /pf-m-current/ });

      expect(navItems).toHaveLength(0);
    });

    test("GIVEN Navigation WHEN on Resources page THEN Resources navigation item is active", () => {
      setup(["/resources"]);

      const navigation = screen.getByRole("navigation", { name: "Global" });
      const links = within(navigation).getAllByRole("link", {
        name: "Sidebar-Navigation-Item",
      });

      const resourcesLink = links.find((item) => item.textContent === "Resources");
      const navItem =
        resourcesLink?.closest("[data-pf-v6-c-nav__item]") || resourcesLink?.parentElement;

      expect(navItem).toHaveClass("pf-m-current");
    });

    test("GIVEN Navigation WHEN on Desired State page THEN Desired State navigation item is active", () => {
      setup(["/desiredstate"]);

      const navigation = screen.getByRole("navigation", { name: "Global" });
      const links = within(navigation).getAllByRole("link", {
        name: "Sidebar-Navigation-Item",
      });

      const desiredStateLink = links.find((item) => item.textContent === "Desired State");
      const navItem =
        desiredStateLink?.closest("[data-pf-v6-c-nav__item]") || desiredStateLink?.parentElement;

      expect(navItem).toHaveClass("pf-m-current");
    });
  });
});
