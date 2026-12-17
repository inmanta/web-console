import { UseInfiniteQueryResult, UseQueryResult } from "@tanstack/react-query";
import { screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { ServiceInstanceModel, ServiceModel, words } from "@inmanta/web-console-core";
import { InstanceLog } from "@inmanta/web-console-core/Domain/historyLog";
import { InstanceDetailsContext } from "../../Core/Context";
import { instanceData } from "../../Test/mockData";
import {
  errorServerInstance,
  emptyResourcesServer,
  defaultServer,
  instanceResource,
} from "../../Test/mockServer";
import { renderWithInstanceDetailsSetup } from "../../Test/testSetup";
import { ResourcesTabContent } from "./ResourcesTabContent";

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

  expect(await screen.findByText(instanceResource.resourceId)).toBeVisible();
  expect(screen.getByRole("columnheader", { name: words("status") })).toBeVisible();

  await userEvent.click(
    screen.getByRole("button", { name: words("resources.button.statusDetails") })
  );

  expect(await screen.findByText(words("resources.popover.title"))).toBeVisible();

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
