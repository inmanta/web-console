import { QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { HttpResponse, http } from "msw";
import { MockedDependencyProvider, ServiceInstance } from "@inmanta/web-console-test-utils";
import { TestMemoryRouter } from "@inmanta/web-console-test-utils/Utils/TestMemoryRouter";
import { testClient } from "@inmanta/web-console-test-utils/Utils/react-query-setup";
import { setupTestServer } from "@inmanta/web-console-test-utils/Utils/setupTestServer";
import { InstanceCellButton } from "./InstanceCellButton";

function setup(serviceName: string, id: string) {
  const handleClick = vi.fn();
  const component = (
    <QueryClientProvider client={testClient}>
      <TestMemoryRouter>
        <MockedDependencyProvider>
          <InstanceCellButton instanceId={id} serviceName={serviceName} onClick={handleClick} />
        </MockedDependencyProvider>
      </TestMemoryRouter>
    </QueryClientProvider>
  );

  return { component };
}

describe("InstanceCellButton", () => {
  const server = setupTestServer(
    http.get("/lsm/v1/service_inventory/service_name_a/service_instance_id_a", () => {
      return HttpResponse.json({ data: ServiceInstance.a });
    }),
    http.get("/lsm/v1/service_inventory/service_name_a/service_instance_id_b", () => {
      return HttpResponse.json({
        data: {
          ...ServiceInstance.b,
          service_identity_attribute_value: undefined,
        },
      });
    }),
    http.get("/lsm/v1/service_inventory/service_name_a/service_instance_id_c", () => {
      return HttpResponse.json(
        {
          message: "something happened",
        },
        {
          status: 500,
        }
      );
    })
  );

  beforeAll(() => {
    server.listen();
  });

  afterAll(() => {
    server.close();
  });

  test("Given the InstanceCellButton When an instance has an identity Then it is shown instead of the id", async () => {
    const { component } = setup("service_name_a", "service_instance_id_a");

    render(component);

    expect(
      await screen.findByText(ServiceInstance.a.service_identity_attribute_value as string)
    ).toBeVisible();
  });

  test("Given the InstanceCellButton When an instance doesn't have an identity Then the id is shown", async () => {
    const { component } = setup("service_name_a", "service_instance_id_b");

    render(component);

    expect(await screen.findByText("service_instance_id_b")).toBeVisible();
  });

  test("Given the InstanceCellButton When the instance request fails Then the id is shown", async () => {
    const { component } = setup("service_name_a", "service_instance_id_c");

    render(component);

    expect(await screen.findByText("service_instance_id_c")).toBeVisible();
  });
});
