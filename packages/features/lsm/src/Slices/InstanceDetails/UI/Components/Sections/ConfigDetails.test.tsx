import React from "react";
import { screen } from "@testing-library/react";
import { Config } from "@inmanta/web-console-core";
import { EnvironmentDetails, ServiceInstance } from "@inmanta/web-console-test-utils";
import { renderWithProviders } from "@inmanta/web-console-test-utils/Utils/renderWithProviders";
import { ConfigDetails } from "./ConfigDetails";

const component = (config: Config) => (
  <ConfigDetails
    serviceInstanceIdentifier={{
      id: ServiceInstance.a.id,
      service_entity: ServiceInstance.a.service_entity,
      version: ServiceInstance.a.version,
    }}
    config={config}
    defaults={config}
  />
);

it("Config Details takes environment halted status in account", async () => {
  const { rerender } = renderWithProviders(component({}), {
    env: { ...EnvironmentDetails.env, halted: true },
  });

  rerender(component({ enabled: true }));
  expect(await screen.findByRole("switch", { name: "enabled-True" })).toBeDisabled();
});
