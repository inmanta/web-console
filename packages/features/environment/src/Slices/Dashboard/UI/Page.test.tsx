import React, { act } from "react";
import { screen } from "@testing-library/react";
import { configureAxe } from "jest-axe";
import { HttpResponse, http } from "msw";
import { words } from "@inmanta/web-console-core";
import { EnvironmentDetails } from "@inmanta/web-console-test-utils";
import { renderWithProviders } from "@inmanta/web-console-test-utils/Utils/renderWithProviders";
import { setupTestServer } from "@inmanta/web-console-test-utils/Utils/setupTestServer";
import { Page } from "./Page";

// The cards of the dashboard have their own tests, and send their own requests.
vi.mock("./Dashboard", () => ({
  Dashboard: () => <div aria-label="Dashboard-Body" />,
}));

const axe = configureAxe({
  rules: {
    // disable landmark rules when testing isolated components.
    region: { enabled: false },
  },
});

describe("Dashboard Page", () => {
  const server = setupTestServer();

  beforeAll(() => {
    server.listen();
  });

  beforeEach(() => {
    server.resetHandlers();
  });

  afterAll(() => {
    server.close();
  });

  test("Shows an error view when the environment details fetch fails", async () => {
    server.use(
      http.get("/api/v2/environment/c85c0a64-ed45-4cba-bdc5-703f65a225f7", () => {
        return HttpResponse.json(
          {
            message: "something went wrong",
          },
          { status: 500 }
        );
      })
    );
    renderWithProviders(<Page />);

    expect(await screen.findByRole("region", { name: "Dashboard-Loading" })).toBeInTheDocument();

    expect(await screen.findByRole("region", { name: "Dashboard-Failed" })).toBeInTheDocument();

    await act(async () => {
      const results = await axe(document.body);

      expect(results).toHaveNoViolations();
    });
  });

  test("Shows the dashboard once the environment details fetch succeeds", async () => {
    server.use(
      http.get("/api/v2/environment/c85c0a64-ed45-4cba-bdc5-703f65a225f7", () => {
        return HttpResponse.json({
          data: EnvironmentDetails.a,
        });
      })
    );
    renderWithProviders(<Page />);

    expect(await screen.findByRole("region", { name: "Dashboard-Loading" })).toBeInTheDocument();

    expect(await screen.findByLabelText("Dashboard-Body")).toBeInTheDocument();
    expect(screen.getByText(words("dashboard.title"))).toBeInTheDocument();
  });
});
