import { screen } from "@testing-library/react";
import { HttpResponse, http } from "msw";
import { lsmFeature } from "@inmanta/web-console-feature-lsm";
import { Service } from "@inmanta/web-console-test-utils";
import { renderWithProviders } from "@inmanta/web-console-test-utils/Utils/renderWithProviders";
import { setupTestServer } from "@inmanta/web-console-test-utils/Utils/setupTestServer";
import { ServiceFormPage } from "./ServiceFormPage";

const serviceUrl = `/lsm/v1/service_catalog/${Service.a.name}`;

const setup = () =>
  renderWithProviders(
    <ServiceFormPage pageTitle="Form page" ariaLabel="FormPage" serviceName={Service.a.name}>
      {(service) => <p>Form of {service.name}</p>}
    </ServiceFormPage>,
    { features: [lsmFeature] }
  );

describe("ServiceFormPage", () => {
  const server = setupTestServer(
    http.get(serviceUrl, () => HttpResponse.json({ data: Service.a }))
  );

  beforeAll(() => server.listen());

  afterEach(() => server.resetHandlers());

  afterAll(() => server.close());

  test("GIVEN ServiceFormPage WHEN the service loads THEN it renders the form for the service", async () => {
    setup();

    expect(screen.getByRole("region", { name: "FormPage-Loading" })).toBeInTheDocument();
    expect(await screen.findByRole("generic", { name: "FormPage-Success" })).toHaveTextContent(
      `Form of ${Service.a.name}`
    );
  });

  test("GIVEN ServiceFormPage WHEN the service fails to load THEN it shows the error", async () => {
    server.use(
      http.get(serviceUrl, () =>
        HttpResponse.json({ message: "Service went wrong" }, { status: 500 })
      )
    );

    setup();

    expect(await screen.findByRole("region", { name: "FormPage-Failed" })).toHaveTextContent(
      "Service went wrong"
    );
  });
});
