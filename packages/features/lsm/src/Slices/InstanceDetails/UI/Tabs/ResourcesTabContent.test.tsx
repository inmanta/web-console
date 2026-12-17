import { UseInfiniteQueryResult, UseQueryResult } from "@tanstack/react-query";
import { screen } from "@testing-library/react";
import { ServiceInstanceModel, ServiceModel, words } from "@inmanta/web-console-core";
import { InstanceLog } from "@inmanta/web-console-core/Domain/historyLog";
import { response } from "@inmanta/web-console-test-utils/Data/resource";
import { InstanceDetailsContext } from "../../Core/Context";
import { instanceData } from "../../Test/mockData";
import { errorServerInstance, emptyResourcesServer, defaultServer } from "../../Test/mockServer";
import { renderWithInstanceDetailsSetup } from "../../Test/testSetup";
import { ResourcesTabContent } from "./ResourcesTabContent";

const [{ node: resource }] = response.data.resources.edges;

const setup = (instance: ServiceInstanceModel) => {
  return renderWithInstanceDetailsSetup(
    <InstanceDetailsContext.Provider
      value={{
        instance,
        logsQuery: {} as UseInfiniteQueryResult<InstanceLog[], Error>,
        serviceModelQuery: {} as UseQueryResult<ServiceModel, Error>,
      }}
    >
      <ResourcesTabContent />
    </InstanceDetailsContext.Provider>
  );
};

it("should render error view correctly", async () => {
  const server = errorServerInstance;

  server.listen();

  setup(instanceData);

  expect(await screen.findByLabelText("Error_view-Resources-content")).toBeVisible();
  expect(screen.getByText("Something went wrong")).toBeVisible();

  server.close();
});

it("should render the resources with their state", async () => {
  const server = defaultServer;

  server.listen();

  setup(instanceData);

  expect(await screen.findByText(resource.resourceId)).toBeVisible();
  expect(screen.getByRole("columnheader", { name: words("status") })).toBeVisible();
  expect(
    screen.getByRole("button", { name: words("resources.button.statusDetails") })
  ).toBeVisible();

  server.close();
});

it("should render information about no resources correctly", async () => {
  const server = emptyResourcesServer;

  server.listen();

  setup({ ...instanceData, deployment_progress: null });

  expect(await screen.findByText("No resources found")).toBeVisible();
  expect(screen.getByText("No resources could be found for this instance.")).toBeVisible();

  server.close();
});

it("should render information about no deployment progress data correctly", async () => {
  const server = defaultServer;

  server.listen();

  setup({ ...instanceData, deployment_progress: undefined });

  expect(await screen.findByText("There is no data about deployment progress.")).toBeVisible();

  server.close();
});
