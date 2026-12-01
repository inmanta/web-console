import React from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { delay, HttpResponse, http } from "msw";
import { words } from "@inmanta/web-console-core";
import * as ResourceLogs from "@inmanta/web-console-feature-resource-manager/Slices/ResourceDetails/Test/resourceLogs";
import { MockedDependencyProvider } from "@inmanta/web-console-test-utils";
import { TestMemoryRouter } from "@inmanta/web-console-test-utils/Utils/TestMemoryRouter";
import { testClient } from "@inmanta/web-console-test-utils/Utils/react-query-setup";
import { setupTestServer } from "@inmanta/web-console-test-utils/Utils/setupTestServer";
import { View } from "./View";

function setup() {
  const component = (
    <QueryClientProvider client={testClient}>
      <TestMemoryRouter>
        <MockedDependencyProvider>
          <View resourceId={"abc"} />
        </MockedDependencyProvider>
      </TestMemoryRouter>
    </QueryClientProvider>
  );

  return {
    component,
  };
}
describe("ResourceLogsView", () => {
  const server = setupTestServer();

  beforeAll(() => server.listen());
  afterEach(() => server.resetHandlers());
  afterAll(() => server.close());

  test("GIVEN ResourceLogsView THEN shows resource logs", async () => {
    server.use(
      http.get("/api/v2/resource/abc/logs", () => {
        delay(100);

        return HttpResponse.json(ResourceLogs.logsResponse);
      })
    );
    const { component } = setup();

    render(component);

    expect(screen.getByRole("region", { name: "ResourceLogs-Loading" })).toBeVisible();

    expect(await screen.findByRole("grid", { name: "ResourceLogsTable" })).toBeVisible();

    const rows = await screen.findAllByRole("rowgroup", {
      name: "ResourceLogRow",
    });

    expect(rows).toHaveLength(3);
  });

  test("GIVEN ResourceLogsView WHEN filtered on message THEN only shows relevant logs", async () => {
    server.use(
      http.get("/api/v2/resource/abc/logs", ({ request }) => {
        if (request.url.includes("filter.message=failed")) {
          return HttpResponse.json({
            ...ResourceLogs.logsResponse,
            data: [ResourceLogs.logsResponse.data[0]],
          });
        }

        return HttpResponse.json(ResourceLogs.logsResponse);
      })
    );
    const { component } = setup();

    render(component);

    expect(await screen.findByRole("grid", { name: "ResourceLogsTable" })).toBeVisible();

    await userEvent.click(screen.getByRole("button", { name: /Filters/i, pressed: false }));

    const messageFilter = await screen.findByPlaceholderText(
      words("resources.logs.message.placeholder")
    );

    await userEvent.type(messageFilter, "failed{enter}");

    const row = await screen.findByRole("rowgroup", {
      name: "ResourceLogRow",
    });

    expect(row).toBeInTheDocument();
  });

  test("GIVEN ResourceLogsView WHEN sorting changes AND we are not on the first page THEN we are sent back to the first page", async () => {
    server.use(
      http.get("/api/v2/resource/abc/logs", ({ request }) => {
        if (request.url.includes("&end=")) {
          return HttpResponse.json({
            ...ResourceLogs.logsResponse,
            data: ResourceLogs.logsResponse.data.slice(0, 1),
          });
        }

        return HttpResponse.json({
          ...ResourceLogs.logsResponse,
          metadata: {
            total: 103,
            before: 0,
            after: 3,
            page_size: 100,
          },
        });
      })
    );
    const { component } = setup();

    render(component);

    const rows = await screen.findAllByRole("rowgroup", {
      name: "ResourceLogRow",
    });

    expect(rows).toHaveLength(3);

    await userEvent.click(screen.getByLabelText("Go to next page"));

    const updatedRows = await screen.findAllByRole("rowgroup", {
      name: "ResourceLogRow",
    });

    expect(updatedRows).toHaveLength(1);

    //sort on the second page
    await userEvent.click(screen.getByText("Timestamp"));

    const initialRows = await screen.findAllByRole("rowgroup", {
      name: "ResourceLogRow",
    });

    expect(initialRows).toHaveLength(3);
  });
});
