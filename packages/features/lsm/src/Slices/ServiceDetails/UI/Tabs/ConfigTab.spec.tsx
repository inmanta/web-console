import { Route, Routes } from "react-router";
import { screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { HttpResponse, http } from "msw";
import { Page } from "@inmanta/web-console-feature-lsm/Slices/ServiceDetails/UI/Page";
import { Service } from "@inmanta/web-console-test-utils";
import { renderWithProviders } from "@inmanta/web-console-test-utils/Utils/renderWithProviders";
import { setupTestServer } from "@inmanta/web-console-test-utils/Utils/setupTestServer";

function setup() {
  renderWithProviders(
    <Routes>
      <Route path="/lsm/catalog/:service/details" element={<Page />} />
    </Routes>,
    { initialEntries: [`/lsm/catalog/${Service.a.name}/details`] }
  );
}
describe("ServiceCatalog", () => {
  const server = setupTestServer();

  beforeAll(() => {
    server.use(
      http.get("/lsm/v1/service_catalog/service_name_a", () => {
        return HttpResponse.json({ data: Service.a });
      }),
      http.get("/lsm/v1/service_catalog/service_name_a/config", () => {
        return HttpResponse.json({ data: { test: Service.a.config } });
      })
    );
    server.listen();
  });

  afterAll(() => {
    server.close();
  });

  test("GIVEN ServiceCatalog WHEN click on config tab THEN shows config tab", async () => {
    setup();

    const configButton = await screen.findByRole("tab", { name: "Config" });

    await userEvent.click(configButton);

    expect(screen.getByTestId("ServiceConfig")).toBeVisible();
  });

  test("GIVEN ServiceCatalog WHEN config tab is active THEN shows SettingsList", async () => {
    setup();
    const configButton = await screen.findByRole("tab", { name: "Config" });

    await userEvent.click(configButton);

    expect(await screen.findByRole("generic", { name: "SettingsList" })).toBeVisible();
  });
});
