import { act } from "react";
import { screen } from "@testing-library/react";
import { configureAxe } from "jest-axe";
import { Config } from "@inmanta/web-console-core";
import { EnvironmentDetails, Service } from "@inmanta/web-console-test-utils";
import { renderWithProviders } from "@inmanta/web-console-test-utils/Utils/renderWithProviders";
import { ConfigList } from "./ConfigList";

const axe = configureAxe({
  rules: {
    // disable landmark rules when testing isolated components.
    region: { enabled: false },
  },
});

const component = (config: Config) => <ConfigList serviceName={Service.a.name} config={config} />;

it("Config Details takes environment halted status in account", async () => {
  const { rerender } = renderWithProviders(component({}), { env: EnvironmentDetails.halted });

  rerender(component({ enabled: true }));
  expect(await screen.findByRole("switch", { name: "enabled-True" })).toBeDisabled();

  await act(async () => {
    const results = await axe(document.body);

    expect(results).toHaveNoViolations();
  });
});
