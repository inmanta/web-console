import { Route, Routes } from "react-router";
import { screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { HttpResponse, delay, http } from "msw";
import { getShortUuidFromRaw } from "@inmanta/web-console-core";
import { Page } from "@inmanta/web-console-feature-lsm/Slices/ServiceDetails/UI/Page";
import { Service, Callback } from "@inmanta/web-console-test-utils";
import { renderWithProviders } from "@inmanta/web-console-test-utils/Utils/renderWithProviders";
import { setupTestServer } from "@inmanta/web-console-test-utils/Utils/setupTestServer";

const server = setupTestServer();

function setup() {
  renderWithProviders(
    <Routes>
      <Route path="/lsm/catalog/:service/details" element={<Page />} />
    </Routes>,
    { initialEntries: [`/lsm/catalog/${Service.a.name}/details`] }
  );
}

test("GIVEN ServiceDetails WHEN click on callbacks tab THEN shows callbacks tab", async () => {
  server.use(
    http.get("/lsm/v1/service_catalog/service_name_a", () => {
      return HttpResponse.json({ data: Service.a });
    }),
    http.get("lsm/v1/callbacks", async () => {
      await delay(500);

      return HttpResponse.json({ data: Callback.list });
    })
  );
  server.listen();
  const shortenUUID = getShortUuidFromRaw(Callback.list[0].callback_id);

  setup();

  const callbacksButton = await screen.findByRole("tab", { name: "Callbacks" });

  await userEvent.click(callbacksButton);

  expect(screen.getByRole("region", { name: "Callbacks-Loading" })).toBeVisible();

  expect(await screen.findByRole("grid", { name: "CallbacksTable" })).toBeVisible();
  expect(screen.getByRole("row", { name: "CallbackRow-" + shortenUUID })).toBeVisible();

  server.close();
});
