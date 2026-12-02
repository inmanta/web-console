import { QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { HttpResponse, http } from "msw";
import { lsmFeature } from "@inmanta/web-console-feature-lsm";
import {
  MockedDependencyProvider,
  Service,
  ServiceInstance,
} from "@inmanta/web-console-test-utils";
import { TestMemoryRouter } from "@inmanta/web-console-test-utils/Utils/TestMemoryRouter";
import { testClient } from "@inmanta/web-console-test-utils/Utils/react-query-setup";
import { setupTestServer } from "@inmanta/web-console-test-utils/Utils/setupTestServer";
import { InstanceFormPage, ServiceFormPage } from "./InstanceFormPage";

const instanceId = ServiceInstance.a.id;
const serviceUrl = `/lsm/v1/service_catalog/${Service.a.name}`;
const instanceUrl = `/lsm/v1/service_inventory/${Service.a.name}/${instanceId}`;

const setup = (page: React.ReactNode) => (
  <QueryClientProvider client={testClient}>
    <TestMemoryRouter>
      <MockedDependencyProvider features={[lsmFeature]}>{page}</MockedDependencyProvider>
    </TestMemoryRouter>
  </QueryClientProvider>
);

const serviceFormPage = (
  <ServiceFormPage pageTitle="Form page" ariaLabel="FormPage" serviceName={Service.a.name}>
    {(serviceEntity) => <p>Form of {serviceEntity.name}</p>}
  </ServiceFormPage>
);

const instanceFormPage = (
  <InstanceFormPage
    pageTitle="Form page"
    ariaLabel="FormPage"
    header={(identifier) => `Header of ${identifier}`}
    serviceName={Service.a.name}
    instanceId={instanceId}
  >
    {(serviceEntity, instance) => (
      <p>
        Form of {serviceEntity.name} {instance.id}
      </p>
    )}
  </InstanceFormPage>
);

describe("InstanceFormPage", () => {
  const server = setupTestServer(
    http.get(serviceUrl, () => HttpResponse.json({ data: Service.a })),
    http.get(instanceUrl, () => HttpResponse.json({ data: ServiceInstance.a }))
  );

  beforeAll(() => server.listen());

  beforeEach(() => testClient.clear());

  afterEach(() => server.resetHandlers());

  afterAll(() => server.close());

  test("GIVEN ServiceFormPage WHEN the service loads THEN it renders the form for the service", async () => {
    render(setup(serviceFormPage));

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

    render(setup(serviceFormPage));

    expect(await screen.findByRole("region", { name: "FormPage-Failed" })).toHaveTextContent(
      "Service went wrong"
    );
  });

  test("GIVEN InstanceFormPage WHEN the service and instance load THEN the header names the instance by its identity", async () => {
    render(setup(instanceFormPage));

    expect(screen.getByText(`Header of ${instanceId}`)).toBeVisible();
    expect(screen.getByRole("region", { name: "FormPage-Loading" })).toBeInTheDocument();

    expect(await screen.findByRole("generic", { name: "FormPage-Success" })).toHaveTextContent(
      `Form of ${Service.a.name} ${instanceId}`
    );
    expect(
      screen.getByText(`Header of ${ServiceInstance.a.service_identity_attribute_value}`)
    ).toBeVisible();
  });

  test("GIVEN InstanceFormPage WHEN the instance has no identity THEN the header names it by its id", async () => {
    server.use(
      http.get(instanceUrl, () =>
        HttpResponse.json({
          data: { ...ServiceInstance.a, service_identity_attribute_value: undefined },
        })
      )
    );

    render(setup(instanceFormPage));

    expect(await screen.findByRole("generic", { name: "FormPage-Success" })).toBeInTheDocument();
    expect(screen.getByText(`Header of ${instanceId}`)).toBeVisible();
  });

  test("GIVEN InstanceFormPage WHEN the instance fails to load THEN it shows the error", async () => {
    server.use(
      http.get(instanceUrl, () =>
        HttpResponse.json({ message: "Instance went wrong" }, { status: 500 })
      )
    );

    render(setup(instanceFormPage));

    expect(await screen.findByRole("region", { name: "FormPage-Failed" })).toHaveTextContent(
      "Instance went wrong"
    );
    expect(screen.getByText(`Header of ${instanceId}`)).toBeVisible();
  });
});
