import { act } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { configureAxe } from "jest-axe";
import { http, HttpResponse } from "msw";
import { orchestrationEngineFeature } from "@inmanta/web-console-feature-orchestration-engine";
import { MockedDependencyProvider, Resource } from "@inmanta/web-console-test-utils";
import { TestMemoryRouter } from "@inmanta/web-console-test-utils/Utils/TestMemoryRouter";
import { testClient } from "@inmanta/web-console-test-utils/Utils/react-query-setup";
import { setupTestServer } from "@inmanta/web-console-test-utils/Utils/setupTestServer";
import { Page } from "./Page";

const axe = configureAxe({
  rules: {
    // disable landmark rules when testing isolated components.
    region: { enabled: false },
  },
});

function setup() {
  const component = (
    <QueryClientProvider client={testClient}>
      <TestMemoryRouter>
        <MockedDependencyProvider features={[orchestrationEngineFeature]}>
          <Page version="123" />
        </MockedDependencyProvider>
      </TestMemoryRouter>
    </QueryClientProvider>
  );

  return { component };
}
describe("DesiredStateDetails", () => {
  const server = setupTestServer();

  beforeAll(() => {
    server.listen();
  });
  afterEach(() => {
    server.resetHandlers();
    testClient.clear();
  });
  afterAll(() => {
    server.close();
  });

  test("GIVEN DesiredStateDetails page THEN shows loading resource table", async () => {
    server.use(
      http.get("/api/v2/desiredstate/123", () => {
        return HttpResponse.json(Resource.responseFromVersion);
      })
    );
    const { component } = setup();

    render(component);

    expect(screen.getByRole("region", { name: "VersionResourcesTable-Loading" })).toBeVisible();
    expect(screen.getByRole("heading", { level: 1, name: "Details" })).toBeVisible();
    expect(screen.getByTestId("version-label")).toHaveTextContent("Version: 123");

    await act(async () => {
      const results = await axe(document.body);

      expect(results).toHaveNoViolations();
    });
  });

  test("GIVEN DesiredStateDetails page WHEN api returns no items THEN shows empty resource table", async () => {
    server.use(
      http.get("/api/v2/desiredstate/123", () => {
        return HttpResponse.json({
          ...Resource.responseFromVersion,
          data: [],
        });
      })
    );
    const { component } = setup();

    render(component);

    await waitFor(() => {
      expect(
        screen.getByRole("generic", {
          name: "VersionResourcesTable-Empty",
        })
      ).toBeVisible();
    });

    await act(async () => {
      const results = await axe(document.body);

      expect(results).toHaveNoViolations();
    });
  });

  test("GIVEN DesiredStateDetails page WHEN api returns error THEN shows error", async () => {
    server.use(
      http.get("/api/v2/desiredstate/123", () => {
        return HttpResponse.json(
          {
            message: "something went wrong",
          },
          { status: 500 }
        );
      })
    );
    const { component } = setup();

    render(component);

    expect(
      await screen.findByRole("region", {
        name: "VersionResourcesTable-Error",
      })
    ).toBeVisible();

    await act(async () => {
      const results = await axe(document.body);

      expect(results).toHaveNoViolations();
    });
  });

  test("GIVEN DesiredStateDetails page WHEN api returns items THEN shows success resource table", async () => {
    server.use(
      http.get("/api/v2/desiredstate/123", () => {
        return HttpResponse.json(Resource.responseFromVersion);
      })
    );

    const { component } = setup();

    render(component);

    expect(
      await screen.findByRole("grid", {
        name: "VersionResourcesTable-Success",
      })
    ).toBeVisible();

    expect(await screen.findByTestId("version-label")).toHaveTextContent("Version: 123");

    await act(async () => {
      const results = await axe(document.body);

      expect(results).toHaveNoViolations();
    });
  });

  test("GIVEN DesiredStateDetails page WHEN sorting changes AND we are not on the first page THEN we are sent back to the first page", async () => {
    const user = userEvent.setup({ delay: null });
    server.use(
      http.get("/api/v2/desiredstate/123", ({ request }) => {
        if (request.url.includes("&end=fake-first-param")) {
          return HttpResponse.json({
            ...Resource.responseFromVersion,
            data: Resource.responseFromVersion.data.slice(0, 4),
          });
        }

        return HttpResponse.json({
          ...Resource.responseFromVersion,
          metadata: {
            total: 103,
            before: 0,
            after: 83,
            page_size: 20,
          },
          links: {
            self: "",
            next: "/fake-link?end=fake-first-param",
          },
        });
      })
    );
    const { component } = setup();

    render(component);
    await screen.findByRole("grid", { name: "VersionResourcesTable-Success" });
    expect(await screen.findAllByLabelText("Resource Table Row")).toHaveLength(6);

    //go to next page
    await user.click(screen.getByLabelText("Go to next page"));

    await waitFor(() => {
      expect(screen.getAllByLabelText("Resource Table Row")).toHaveLength(4);
    });

    //sort on the second page
    await user.click(screen.getByRole("button", { name: "Type" }));

    await waitFor(() => {
      expect(screen.getAllByLabelText("Resource Table Row")).toHaveLength(6);
    });
  });
});
