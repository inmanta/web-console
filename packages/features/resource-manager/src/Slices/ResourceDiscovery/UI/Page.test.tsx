import { act } from "react";
import { Page } from "@patternfly/react-core";
import { QueryClientProvider } from "@tanstack/react-query";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { http, HttpResponse } from "msw";
import { resourceManagerFeature } from "@inmanta/web-console-feature-resource-manager";
import { MockedDependencyProvider } from "@inmanta/web-console-test-utils";
import { TestMemoryRouter } from "@inmanta/web-console-test-utils/Utils/TestMemoryRouter";
import { testClient } from "@inmanta/web-console-test-utils/Utils/react-query-setup";
import { setupTestServer } from "@inmanta/web-console-test-utils/Utils/setupTestServer";
import * as DiscoveredResources from "../Test/mockData";
import { DiscoveredResourcesPage } from ".";

function setup() {
  const component = (
    <QueryClientProvider client={testClient}>
      <TestMemoryRouter initialEntries={[""]}>
        <MockedDependencyProvider features={[resourceManagerFeature]}>
          <Page>
            <DiscoveredResourcesPage />
          </Page>
        </MockedDependencyProvider>
      </TestMemoryRouter>
    </QueryClientProvider>
  );

  return {
    component,
  };
}

describe("DiscoveredResourcesPage", () => {
  const server = setupTestServer();

  beforeAll(() => server.listen());
  afterEach(() => {
    server.resetHandlers();
    testClient.clear();
  });
  afterAll(() => server.close());

  test("GIVEN Discovered Resources page WHEN the request fails THEN the title stays visible", async () => {
    server.use(
      http.get("/api/v2/discovered", () => HttpResponse.json({ message: "error" }, { status: 500 }))
    );

    const { component } = setup();

    render(component);

    expect(screen.getByRole("heading", { level: 1, name: "Discovered Resources" })).toBeVisible();
    expect(
      await screen.findByRole("region", { name: "DiscoveredResourcesView-Error" })
    ).toBeVisible();
    expect(screen.getByRole("heading", { level: 1, name: "Discovered Resources" })).toBeVisible();
  });

  test("GIVEN Discovered Resources page THEN shows table", async () => {
    let callCount = 0;
    server.use(
      http.get("/api/v2/discovered", () => {
        callCount += 1;

        // First call: return full dataset
        if (callCount === 1) {
          return HttpResponse.json(DiscoveredResources.discoveredResourcesResponse);
        }

        // Subsequent calls (e.g., after applying a filter): return a filtered subset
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

    const { component } = setup();

    render(component);

    const rows = await screen.findAllByRole("row", {
      name: "DiscoveredResourceRow",
    });

    expect(rows).toHaveLength(17);

    // Check that the first row shows parsed resource ID components
    expect(within(rows[0]).getByTestId("Type")).toHaveTextContent("VirtualMachine");

    expect(within(rows[0]).getByTestId("Agent")).toHaveTextContent("lab");

    expect(within(rows[0]).getByTestId("Value")).toHaveTextContent("acisim");

    // Check that action buttons are present
    expect(
      within(rows[0]).getByRole("button", {
        name: "Show Details",
      })
    ).toBeVisible();

    // Open the filter drawer and apply a value filter
    const user = userEvent.setup();

    await user.click(screen.getByRole("button", { name: /filters/i }));

    const valueInput = await screen.findByRole("textbox", { name: "Value" });

    await user.type(valueInput, "ubuntu{Enter}");

    const filteredRows = await screen.findAllByRole("row", {
      name: "DiscoveredResourceRow",
    });
    expect(filteredRows).toHaveLength(2);

    // Check the filtered results contain expected values
    const firstValue = within(filteredRows[0]).getByTestId("Value");
    const secondValue = within(filteredRows[1]).getByTestId("Value");
    expect(firstValue.textContent + secondValue.textContent).toMatch(/ubuntu/i);

    await act(async () => {
      const results = await axe(document.body);
      expect(results).toHaveNoViolations();
    });
  });
});
