import { QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { HttpResponse, http } from "msw";
import { lsmFeature } from "@inmanta/web-console-feature-lsm";
import { MockedDependencyProvider, Service } from "@inmanta/web-console-test-utils";
import { TestMemoryRouter } from "@inmanta/web-console-test-utils/Utils/TestMemoryRouter";
import { testClient } from "@inmanta/web-console-test-utils/Utils/react-query-setup";
import { setupTestServer } from "@inmanta/web-console-test-utils/Utils/setupTestServer";
import { ServiceFormPage } from "./ServiceFormPage";

const serviceUrl = `/lsm/v1/service_catalog/${Service.a.name}`;

const component = (
  <QueryClientProvider client={testClient}>
    <TestMemoryRouter>
      <MockedDependencyProvider features={[lsmFeature]}>
        <ServiceFormPage pageTitle="Form page" ariaLabel="FormPage" serviceName={Service.a.name}>
          {(serviceEntity) => <p>Form of {serviceEntity.name}</p>}
        </ServiceFormPage>
      </MockedDependencyProvider>
    </TestMemoryRouter>
  </QueryClientProvider>
);

describe("ServiceFormPage", () => {
  const server = setupTestServer(
    http.get(serviceUrl, () => HttpResponse.json({ data: Service.a }))
  );

  beforeAll(() => server.listen());

  afterEach(() => {
    server.resetHandlers();
    testClient.clear();
  });

  afterAll(() => server.close());

  test("GIVEN ServiceFormPage WHEN the service loads THEN it renders the form for the service", async () => {
    render(component);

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

    render(component);

    expect(await screen.findByRole("region", { name: "FormPage-Failed" })).toHaveTextContent(
      "Service went wrong"
    );
  });
});
