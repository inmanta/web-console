import React, { act } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { configureAxe } from "jest-axe";
import {
  ownerServiceFallbackIconName,
  ServiceModel,
  serviceFallbackIconName,
  words,
} from "@inmanta/web-console-core";
import { lsmFeature } from "@inmanta/web-console-feature-lsm";
import { getLabelName } from "@inmanta/web-console-feature-lsm/Components/InstanceSummaryLabels";
import { MockedDependencyProvider, Service } from "@inmanta/web-console-test-utils";
import { TestMemoryRouter } from "@inmanta/web-console-test-utils/Utils/TestMemoryRouter";
import { testClient } from "@inmanta/web-console-test-utils/Utils/react-query-setup";
import {
  aviLoadBalancerCluster,
  aviVirtualIp,
  deployment,
  deploymentTree,
  dnsRecord,
  firewall,
  linuxVm,
  loadBalancer,
  router,
  vpn,
} from "../Test/mockData";
import { CatalogSections } from "./CatalogSections";
import { createCatalogSections } from "./helpers";

const axe = configureAxe({
  rules: {
    // disable landmark rules when testing isolated components.
    region: { enabled: false },
  },
});

const search = "?env=aaa";

const Component = (serviceModels: ServiceModel[]) => {
  return (
    <QueryClientProvider client={testClient}>
      <TestMemoryRouter initialEntries={["/lsm/catalog" + search]}>
        <MockedDependencyProvider features={[lsmFeature]}>
          <CatalogSections
            sections={createCatalogSections(serviceModels)}
            ownerNamesOfMatchingServices={new Set()}
          />
        </MockedDependencyProvider>
      </TestMemoryRouter>
    </QueryClientProvider>
  );
};

afterEach(() => {
  testClient.clear();
});

test("GIVEN CatalogSections WHEN no service has a group THEN one list without section headings is shown", async () => {
  render(Component([Service.a, Service.b]));

  const list = screen.getByRole("list", { name: words("catalog.title") });

  expect(within(list).getByTestId(Service.a.name + "-item")).toBeInTheDocument();
  expect(within(list).getByTestId(Service.b.name + "-item")).toBeInTheDocument();
  expect(screen.queryByText(words("catalog.section.ungrouped"))).not.toBeInTheDocument();

  await act(async () => {
    const results = await axe(document.body);

    expect(results).toHaveNoViolations();
  });
});

test("GIVEN CatalogSections WHEN services have groups THEN each group gets a heading with its counts", async () => {
  const networkServices = [router, vpn];

  render(Component([linuxVm, firewall, ...networkServices]));

  const headings = screen
    .getAllByRole("heading", { level: 2 })
    .map((heading) => heading.textContent);

  expect(headings).toEqual([
    router.entity_annotations?.web_group,
    firewall.entity_annotations?.web_group,
    words("catalog.section.ungrouped"),
  ]);
  expect(
    screen.getByText(
      words("catalog.section.count")(
        networkServices.length,
        Number(router.instance_summary?.total) + Number(vpn.instance_summary?.total)
      )
    )
  ).toBeVisible();

  const networkList = screen.getByRole("list", {
    name: router.entity_annotations?.web_group,
  });

  expect(within(networkList).getByTestId(router.name + "-item")).toBeInTheDocument();
  expect(within(networkList).getByTestId(vpn.name + "-item")).toBeInTheDocument();

  await act(async () => {
    const results = await axe(document.body);

    expect(results).toHaveNoViolations();
  });
});

test("GIVEN CatalogSections WHEN an owner is collapsed THEN a not success label counts the non-success instances below it", async () => {
  render(Component(deploymentTree));

  const getNotSuccessLabels = () =>
    screen.queryAllByRole("group", {
      name: words("catalog.ownedServices.notSuccess"),
      hidden: true,
    });
  const getItemId = (element: HTMLElement) => element.closest("li")?.id;
  const virtualIpFailedCount = Number(aviVirtualIp.instance_summary?.by_state.failed);
  const dnsRecordFailedCount = Number(dnsRecord.instance_summary?.by_state.failed);
  const creatingCount = Number(dnsRecord.instance_summary?.by_state.creating);
  const startCount = Number(aviVirtualIp.instance_summary?.by_state.start);

  expect(getNotSuccessLabels().map(getItemId)).toEqual([
    deployment.name,
    aviLoadBalancerCluster.name,
  ]);

  const [deploymentNotSuccessLabel, clusterNotSuccessLabel] = getNotSuccessLabels();

  expect(deploymentNotSuccessLabel).toBeVisible();
  expect(clusterNotSuccessLabel).not.toBeVisible();
  // Each count follows the accessible name of its label icon.
  expect(deploymentNotSuccessLabel.textContent).toBe(
    `${getLabelName("danger")}${dnsRecordFailedCount + virtualIpFailedCount}` +
      `${getLabelName("info")}${creatingCount}` +
      `${getLabelName("no_label")}${startCount}`
  );

  act(() => deploymentNotSuccessLabel.focus());

  const tooltip = await screen.findByRole("tooltip");
  const getOwnedServiceState = (service: ServiceModel, stateName: string) =>
    words("catalog.ownedServices.ownedServiceState")(
      String(service.entity_annotations?.web_title),
      service.lifecycle.states.find(({ name }) => name === stateName)?.annotations?.web_label ||
        stateName
    );

  expect(within(tooltip).getByText(words("catalog.ownedServices.notSuccess"))).toBeInTheDocument();
  expect(
    within(tooltip)
      .getAllByText(/: /)
      .map((ownedServiceState) => [
        ownedServiceState.textContent,
        ownedServiceState.nextElementSibling?.textContent,
      ])
  ).toEqual([
    [getOwnedServiceState(dnsRecord, "failed"), String(dnsRecordFailedCount)],
    [getOwnedServiceState(aviVirtualIp, "failed"), String(virtualIpFailedCount)],
    [getOwnedServiceState(dnsRecord, "creating"), String(creatingCount)],
    [getOwnedServiceState(aviVirtualIp, "start"), String(startCount)],
  ]);

  await userEvent.click(
    screen.getByRole("button", {
      name: words("catalog.ownedServices.count")(deployment.owned_entities.length),
    })
  );

  expect(getNotSuccessLabels().map(getItemId)).toEqual([aviLoadBalancerCluster.name]);
  expect(getNotSuccessLabels()[0]).toBeVisible();
});

test("GIVEN CatalogSections WHEN services own other services THEN they are nested under their owner and collapsed", async () => {
  render(Component([linuxVm, ...deploymentTree]));

  const list = screen.getByRole("list", { name: words("catalog.title") });
  const getVisibleServiceNames = () =>
    within(list)
      .getAllByRole("listitem")
      .map((item) => item.id)
      .filter((id) => id !== "");

  expect(getVisibleServiceNames()).toEqual([deployment.name, linuxVm.name]);
  const ownedServicesToggle = within(screen.getByTestId(deployment.name + "-item")).getByRole(
    "button",
    { name: words("catalog.ownedServices.count")(deployment.owned_entities.length) }
  );

  expect(ownedServicesToggle).toHaveAttribute("aria-expanded", "false");

  await userEvent.click(ownedServicesToggle);

  expect(ownedServicesToggle).toHaveAttribute("aria-expanded", "true");

  expect(getVisibleServiceNames()).toEqual([
    deployment.name,
    dnsRecord.name,
    aviLoadBalancerCluster.name,
    linuxVm.name,
  ]);
  expect(
    within(screen.getByTestId(deployment.name + "-item")).getByTestId(dnsRecord.name + "-item")
  ).toBeVisible();

  await act(async () => {
    const results = await axe(document.body);

    expect(results).toHaveNoViolations();
  });
});

test("GIVEN CatalogSections WHEN a service has entity annotations THEN its title, raw name and description are shown", async () => {
  render(Component([vpn]));

  const row = screen.getByTestId(vpn.name + "-item");

  expect(
    within(row).getByRole("link", { name: vpn.entity_annotations?.web_title })
  ).toHaveAttribute("href", `/lsm/catalog/${vpn.name}/inventory${search}`);
  expect(within(row).getByText(vpn.name)).toBeVisible();
  expect(within(row).getByText(String(vpn.entity_annotations?.web_description))).toBeVisible();
  expect(within(row).getByTestId(String(vpn.entity_annotations?.web_icon))).toBeInTheDocument();
});

test("GIVEN CatalogSections WHEN some services have a web_icon THEN the others get a fallback icon", async () => {
  const ownerFirewall: ServiceModel = { ...firewall, owned_entities: [linuxVm.name] };

  render(Component([vpn, ownerFirewall, linuxVm]));

  expect(
    within(screen.getByTestId(vpn.name + "-item")).getByTestId(
      String(vpn.entity_annotations?.web_icon)
    )
  ).toBeInTheDocument();
  expect(
    within(screen.getByTestId(firewall.name + "-item")).getByTestId(ownerServiceFallbackIconName)
  ).toBeInTheDocument();
  expect(
    within(screen.getByTestId(linuxVm.name + "-item")).getByTestId(serviceFallbackIconName)
  ).toBeInTheDocument();
});

test("GIVEN CatalogSections WHEN a service has a web_icon THEN its glyph fills the full-height fixed-width box", async () => {
  render(Component([vpn]));

  const svg = screen.getByTestId(String(vpn.entity_annotations?.web_icon)).querySelector("svg");

  if (!svg) {
    throw new Error("No svg rendered for the service icon");
  }

  const glyphBox = getComputedStyle(svg);

  expect(parseFloat(glyphBox.width)).toBeGreaterThan(parseFloat(glyphBox.height));
});

test("GIVEN CatalogSections WHEN no service has a web_icon THEN no row shows an icon", async () => {
  render(Component([Service.a, Service.b]));

  expect(screen.queryByTestId(serviceFallbackIconName)).not.toBeInTheDocument();
  expect(screen.queryByTestId(ownerServiceFallbackIconName)).not.toBeInTheDocument();
});

test("GIVEN CatalogSections WHEN a service has no annotations THEN its name is shown once with its description", async () => {
  render(Component([Service.a]));

  const row = screen.getByTestId(Service.a.name + "-item");

  expect(within(row).getByRole("link", { name: Service.a.name })).toBeVisible();
  expect(within(row).getAllByText(Service.a.name)).toHaveLength(1);
  expect(within(row).getByText(String(Service.a.description))).toBeVisible();
});

test("GIVEN CatalogSections WHEN a service has no instances THEN its row shows no instance summary", async () => {
  render(Component([linuxVm, loadBalancer, vpn]));

  expect(
    within(screen.getByTestId(linuxVm.name + "-item")).queryByLabelText(
      words("catalog.summary.title")
    )
  ).not.toBeInTheDocument();
  expect(
    within(screen.getByTestId(loadBalancer.name + "-item")).queryByLabelText(
      words("catalog.summary.title")
    )
  ).not.toBeInTheDocument();
  expect(
    within(screen.getByTestId(vpn.name + "-item")).getByLabelText(words("catalog.summary.title"))
  ).toBeVisible();
});

test("GIVEN CatalogSections WHEN service THEN service inventory has correct link", async () => {
  const { container } = render(Component([Service.a]));

  const row = screen.getByTestId(Service.a.name + "-item");

  expect(container.querySelector(`#${Service.a.name}`)).toBe(row);
  const link = within(row).getByRole("link", { name: words("catalog.button.inventory") });

  expect(link).toHaveAttribute("href", `/lsm/catalog/${Service.a.name}/inventory${search}`);
});

test("GIVEN CatalogSections WHEN service THEN service details has correct link", async () => {
  render(Component([Service.a]));

  await userEvent.click(screen.getByLabelText("Actions-dropdown"));

  const link = screen.getByRole("link", { name: words("showDetails") });

  expect(link).toHaveAttribute("href", `/lsm/catalog/${Service.a.name}/details${search}`);

  await act(async () => {
    const results = await axe(document.body);

    expect(results).toHaveNoViolations();
  });
});
