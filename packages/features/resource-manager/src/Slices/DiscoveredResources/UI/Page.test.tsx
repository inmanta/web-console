import { act } from "react";
import { Page } from "@patternfly/react-core";
import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { http, HttpResponse } from "msw";
import { words } from "@inmanta/web-console-core";
import { resourceManagerFeature } from "@inmanta/web-console-feature-resource-manager";
import { renderWithProviders } from "@inmanta/web-console-test-utils/Utils/renderWithProviders";
import { setupTestServer } from "@inmanta/web-console-test-utils/Utils/setupTestServer";
import * as DiscoveredResources from "../Test/mockData";
import { DiscoveredResourcesPage } from ".";

function setup() {
  renderWithProviders(
    <Page>
      <DiscoveredResourcesPage />
    </Page>,
    { features: [resourceManagerFeature], initialEntries: [""] }
  );
}

describe("DiscoveredResourcesPage", () => {
  const server = setupTestServer();

  beforeAll(() => server.listen());
  afterEach(() => server.resetHandlers());
  afterAll(() => server.close());

  test("GIVEN Discovered Resources page WHEN the request fails THEN the title stays visible", async () => {
    server.use(
      http.get("/api/v2/discovered", () => HttpResponse.json({ message: "error" }, { status: 500 }))
    );

    setup();

    expect(screen.getByRole("heading", { level: 1, name: "Discovered Resources" })).toBeVisible();
    expect(
      await screen.findByRole("region", { name: "DiscoveredResourcesView-Error" })
    ).toBeVisible();
    expect(screen.getByRole("heading", { level: 1, name: "Discovered Resources" })).toBeVisible();
  });

  test("GIVEN a discovered resource with a managed_resource_uri WHEN opening its actions THEN links to the managed resource with the same id", async () => {
    server.use(
      http.get("/api/v2/discovered", () =>
        HttpResponse.json(DiscoveredResources.discoveredResourcesResponse)
      )
    );

    setup();

    const rows = await screen.findAllByRole("row", { name: "DiscoveredResourceRow" });

    await userEvent.click(within(rows[0]).getByRole("button", { name: "actions-toggle" }));

    const managedLink = await screen.findByRole("link", {
      name: words("discoveredResources.showResource.managed"),
    });
    const [row] = DiscoveredResources.discoveredResourcesResponse.data;

    expect(decodeURIComponent(managedLink.getAttribute("href") ?? "")).toContain(
      row.discovered_resource_id
    );
    expect(
      screen.getByRole("link", { name: words("discoveredResources.showResource.discovery") })
    ).toBeVisible();
    expect(within(rows[1]).getByRole("button", { name: "actions-toggle" })).toBeDisabled();
  });

  test("GIVEN Discovered Resources page THEN shows table", async () => {
    let callCount = 0;
    server.use(
      http.get("/api/v2/discovered", () => {
        callCount += 1;

        if (callCount === 1) {
          return HttpResponse.json(DiscoveredResources.discoveredResourcesResponse);
        }

        const filtered = DiscoveredResources.discoveredResourcesResponse.data.filter((item) => {
          const value = (item.values as { name?: string }).name ?? "";

          return value.toLowerCase().includes("ubuntu");
        });

        return HttpResponse.json({
          data: filtered,
          links: {
            self: "/api/v2/discovered?limit=20&sort=discovered_resource_id.asc&filter.value=ubuntu",
          },
          metadata: {
            total: filtered.length,
            before: 0,
            after: 0,
            page_size: 20,
          },
        });
      })
    );

    setup();

    const rows = await screen.findAllByRole("row", {
      name: "DiscoveredResourceRow",
    });

    expect(rows).toHaveLength(17);

    expect(within(rows[0]).getByTestId("Type")).toHaveTextContent("VirtualMachine");

    expect(within(rows[0]).getByTestId("Agent")).toHaveTextContent("lab");

    expect(within(rows[0]).getByTestId("Value")).toHaveTextContent("acisim");

    expect(
      within(rows[0]).getByRole("link", {
        name: "Show Details",
      })
    ).toBeVisible();

    const user = userEvent.setup();

    await user.click(screen.getByRole("button", { name: /filters/i }));

    const valueInput = await screen.findByRole("textbox", { name: "Value" });

    await user.type(valueInput, "ubuntu{Enter}");

    const filteredRows = await screen.findAllByRole("row", {
      name: "DiscoveredResourceRow",
    });
    expect(filteredRows).toHaveLength(2);

    const firstValue = within(filteredRows[0]).getByTestId("Value");
    const secondValue = within(filteredRows[1]).getByTestId("Value");
    expect(firstValue.textContent + secondValue.textContent).toMatch(/ubuntu/i);

    await act(async () => {
      const results = await axe(document.body);
      expect(results).toHaveNoViolations();
    });
  });
});
