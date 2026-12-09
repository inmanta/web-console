import { ButtonVariant } from "@patternfly/react-core";
import { screen } from "@testing-library/react";
import { stubRoute } from "@inmanta/web-console-test-utils";
import { renderWithProviders } from "@inmanta/web-console-test-utils/Utils/renderWithProviders";
import { RouteLink } from "./RouteLink";

const resourceId = "resource-1";

describe("RouteLink", () => {
  test("GIVEN the route is registered THEN links to its page and keeps the current search", () => {
    renderWithProviders(
      <RouteLink kind="ResourceDetails" params={{ resourceId }}>
        Details
      </RouteLink>,
      {
        routes: [stubRoute("ResourceDetails")],
        initialEntries: ["/?env=aaa&state.Resources.page=2"],
      }
    );

    expect(screen.getByRole("link", { name: "Details" })).toHaveAttribute(
      "href",
      "/resources/resource-1?env=aaa&state.Resources.page=2"
    );
  });

  test("GIVEN envOnly THEN keeps only the environment of the current search", () => {
    renderWithProviders(
      <RouteLink kind="ResourceDetails" params={{ resourceId }} envOnly>
        Details
      </RouteLink>,
      {
        routes: [stubRoute("ResourceDetails")],
        initialEntries: ["/?env=aaa&state.Resources.page=2"],
      }
    );

    expect(screen.getByRole("link", { name: "Details" }).getAttribute("href")).toMatch(
      /\?env=aaa$/
    );
  });

  test("GIVEN a button variant THEN renders one link with the button look and no button in it", () => {
    renderWithProviders(
      <RouteLink
        kind="ResourceDetails"
        params={{ resourceId }}
        buttonVariant={ButtonVariant.link}
        isInline
      >
        Details
      </RouteLink>,
      { routes: [stubRoute("ResourceDetails")] }
    );

    const link = screen.getByRole("link", { name: "Details" });

    expect(link).toHaveClass("pf-v6-c-button", "pf-m-link", "pf-m-inline");
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  test("GIVEN the route is not registered THEN shows the children without a link", () => {
    renderWithProviders(
      <RouteLink kind="ResourceDetails" params={{ resourceId }}>
        Details
      </RouteLink>
    );

    expect(screen.getByText("Details")).toBeVisible();
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });
});
