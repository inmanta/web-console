import { screen, waitFor } from "@testing-library/react";
import { HttpResponse, http } from "msw";
import { shellFeature } from "@inmanta/web-console-shell/shellFeature";
import { renderWithProviders } from "@inmanta/web-console-test-utils/Utils/renderWithProviders";
import { setupTestServer } from "@inmanta/web-console-test-utils/Utils/setupTestServer";
import { StatusButton } from "./StatusButton";

const setup = () =>
  renderWithProviders(<StatusButton />, {
    features: [shellFeature],
    initialEntries: ["/?env=123"],
  });

describe("StatusButton", () => {
  const server = setupTestServer();

  beforeAll(() => server.listen());
  afterEach(() => server.resetHandlers());
  afterAll(() => server.close());

  test("GIVEN StatusButton WHEN health endpoint returns 200 THEN icon is not red", async () => {
    server.use(
      http.get("/api/v2/health", () => {
        return HttpResponse.json({}, { status: 200 });
      })
    );

    setup();

    const icon = await screen.findByLabelText("ServerStatus action");

    await waitFor(() => {
      expect(icon.querySelector("svg")).not.toHaveStyle("color: red");
    });
  });

  test("GIVEN StatusButton WHEN health endpoint returns 500 THEN icon turns red without crashing", async () => {
    server.use(
      http.get("/api/v2/health", () => {
        return HttpResponse.json({ message: "unhealthy" }, { status: 500 });
      })
    );

    setup();

    const icon = await screen.findByLabelText("ServerStatus action");

    await waitFor(() => {
      expect(icon.querySelector("svg")).toHaveStyle("color: red");
    });
  });

  test("GIVEN StatusButton WHEN a status-down event is dispatched THEN icon turns red", async () => {
    server.use(
      http.get("/api/v2/health", () => {
        return HttpResponse.json({}, { status: 200 });
      })
    );

    setup();

    const icon = await screen.findByLabelText("ServerStatus action");

    await waitFor(() => {
      expect(icon.querySelector("svg")).not.toHaveStyle("color: red");
    });

    document.dispatchEvent(new CustomEvent("status-down"));

    await waitFor(() => {
      expect(icon.querySelector("svg")).toHaveStyle("color: red");
    });
  });
});
