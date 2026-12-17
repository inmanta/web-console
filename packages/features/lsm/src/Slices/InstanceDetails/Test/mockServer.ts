import { HttpResponse, delay, http } from "msw";
import { setupTestServer } from "@inmanta/web-console-test-utils/Utils/setupTestServer";
import {
  logsResponse,
  instanceData,
  instanceDataWithDocumentation,
  instanceDataWithMultipleDocumentation,
  jsonSchema,
  serviceModel,
  serviceModelWithConfig,
  serviceModelWithDocumentation,
  serviceModelWithMultipleDocumentation,
  logsWithDocumentationResponse,
  logsWithMultipleDocumentationResponse,
} from "./mockData";

const getServiceModel = http.get("/lsm/v1/service_catalog/mobileCore", () => {
  return HttpResponse.json({
    data: serviceModel,
  });
});

const getServiceModelError = http.get("/lsm/v1/service_catalog/mobileCore", () => {
  return HttpResponse.json({ message: "Not Found" }, { status: 404 });
});

const getServiceModelWithDocumentation = http.get(
  "/lsm/v1/service_catalog/mobileCore",
  async () => {
    return HttpResponse.json({
      data: serviceModelWithDocumentation,
    });
  }
);

const getServiceModelWithConfig = http.get("/lsm/v1/service_catalog/mobileCore", async () => {
  return HttpResponse.json({
    data: serviceModelWithConfig,
  });
});

const getHistoryLogs = http.get("/lsm/v1/service_inventory/mobileCore/1d96a1ab/log", async () => {
  return HttpResponse.json(logsResponse);
});

const getHistoryLogsError = http.get("/lsm/v1/service_inventory/mobileCore/1d96a1ab/log", () => {
  return HttpResponse.json({ message: "Not Found" }, { status: 404 });
});

const getHistoryLogsInfiniteDelay = http.get(
  "/lsm/v1/service_inventory/mobileCore/1d96a1ab/log",
  async () => {
    await delay("infinite");
  }
);

const getHistoryLogsWithDocumentation = http.get(
  "/lsm/v1/service_inventory/mobileCore/1d96a1ab/log",
  async () => {
    return HttpResponse.json(logsWithDocumentationResponse);
  }
);

const getInstanceData = http.get("/lsm/v1/service_inventory/mobileCore/1d96a1ab", () => {
  return HttpResponse.json({
    data: instanceData,
  });
});

const getInstanceError = http.get("/lsm/v1/service_inventory/mobileCore/1d96a1ab", () => {
  return HttpResponse.json({ message: "Not Found" }, { status: 404 });
});

const getInstanceDataDelayed = http.get(
  "/lsm/v1/service_inventory/mobileCore/1d96a1ab",
  async () => {
    await delay(300);

    return HttpResponse.json({
      data: instanceData,
    });
  }
);

const getInstanceDataWithDocumentation = http.get(
  "/lsm/v1/service_inventory/mobileCore/1d96a1ab",
  async () => {
    return HttpResponse.json({
      data: instanceDataWithDocumentation,
    });
  }
);

const getJSONSchema = http.get("/lsm/v1/service_catalog/mobileCore/schema", () => {
  return HttpResponse.json({
    data: jsonSchema,
  });
});

export const instanceResource = {
  resourceId: "std::File[agent1,path=/tmp/hello]",
  resourceType: "std::File",
  agent: "agent1",
  resourceIdValue: "/tmp/hello",
  requiresLength: 0,
  state: {
    isDeploying: false,
    lastHandlerRun: "SUCCESSFUL",
    compliance: "COMPLIANT",
    blocked: "NOT_BLOCKED",
    lastHandlerRunAt: "2026-04-17T12:00:00.000000+00:00",
    isOrphan: false,
  },
};

const resourcesPage = (nodes: (typeof instanceResource)[]) => ({
  data: {
    data: {
      resources: {
        pageInfo: { hasNextPage: false, endCursor: null },
        edges: nodes.map((node) => ({ node })),
      },
    },
    errors: null,
    extensions: {},
  },
});

const getResources = http.post("/api/v2/graphql", () =>
  HttpResponse.json(resourcesPage([instanceResource]))
);

const getResourcesEmpty = http.post("/api/v2/graphql", () => HttpResponse.json(resourcesPage([])));

const getResourcesError = http.post("/api/v2/graphql", () =>
  HttpResponse.json({ message: "Not Found" }, { status: 404 })
);

const destroyInstance = http.delete(
  "/lsm/v2/service_inventory/mobileCore/1d96a1ab/expert",
  async () => {
    return HttpResponse.json({ status: 200 });
  }
);

const destroyInstanceFailed = http.delete(
  "/lsm/v2/service_inventory/mobileCore/1d96a1ab/expert",
  async () => {
    return HttpResponse.error();
  }
);

const deleteInstance = http.delete("lsm/v1/service_inventory/mobileCore/1d96a1ab", async () => {
  return HttpResponse.json({ status: 200 });
});

const deleteInstanceFailed = http.delete(
  "lsm/v1/service_inventory/mobileCore/1d96a1ab",
  async () => {
    return HttpResponse.error();
  }
);

const postForceStateUpdate = http.post(
  "/lsm/v1/service_inventory/mobileCore/1d96a1ab/expert/state",
  async () => {
    return HttpResponse.json({ status: 200 });
  }
);

const postForceStateUpdateFailed = http.post(
  "/lsm/v1/service_inventory/mobileCore/1d96a1ab/expert/state",
  async () => {
    return HttpResponse.error();
  }
);

const postStateUpdate = http.post(
  "/lsm/v1/service_inventory/mobileCore/1d96a1ab/state",
  async () => {
    return HttpResponse.json({ status: 200 });
  }
);

const postStateUpdateFailed = http.post(
  "/lsm/v1/service_inventory/mobileCore/1d96a1ab/state",
  async () => {
    return HttpResponse.error();
  }
);

/**
 * Setup a test server where the queries are delayed or infinitely delayed
 */
export const loadingServer = setupTestServer(
  getServiceModel,
  getHistoryLogsInfiniteDelay,
  getInstanceData,
  getResources
);

/**
 * Setup a test server where all the initial GET queries return with an error
 */
export const errorServerInstance = setupTestServer(
  getServiceModelError,
  getHistoryLogsError,
  getInstanceError,
  getResourcesError
);

/**
 * Setup a test server where only the HistoryLogs GET query returns an error
 */
export const errorServerHistory = setupTestServer(
  getServiceModelWithConfig,
  getHistoryLogsError,
  getInstanceDataDelayed,
  getResources
);

/**
 * Setup a default test server where all queries succeed
 * This server doesn't have documentation for any attributes
 */
export const defaultServer = setupTestServer(
  getServiceModel,
  getHistoryLogs,
  getInstanceData,
  getJSONSchema,
  deleteInstance,
  destroyInstance,
  postStateUpdate,
  postForceStateUpdate,
  getResources
);

/**
 * Setup a test server where only the actions fail
 * This server doesn't have documentation for any attributes
 */
export const serverFailedActions = setupTestServer(
  getServiceModel,
  getHistoryLogs,
  getInstanceData,
  getJSONSchema,
  deleteInstanceFailed,
  destroyInstanceFailed,
  postStateUpdateFailed,
  postForceStateUpdateFailed,
  getResources
);

/**
 * Setup a test server with documentation for a certain attribute
 */
export const serverWithDocumentation = setupTestServer(
  getServiceModelWithDocumentation,
  getHistoryLogsWithDocumentation,
  getInstanceDataWithDocumentation,
  getResources
);

const getServiceModelWithMultipleDocumentation = http.get(
  "/lsm/v1/service_catalog/mobileCore",
  async () => {
    return HttpResponse.json({
      data: serviceModelWithMultipleDocumentation,
    });
  }
);

const getInstanceDataWithMultipleDocumentation = http.get(
  "/lsm/v1/service_inventory/mobileCore/1d96a1ab",
  async () => {
    return HttpResponse.json({
      data: instanceDataWithMultipleDocumentation,
    });
  }
);

const getHistoryLogsWithMultipleDocumentation = http.get(
  "/lsm/v1/service_inventory/mobileCore/1d96a1ab/log",
  async () => {
    return HttpResponse.json(logsWithMultipleDocumentationResponse);
  }
);

/**
 * Setup a test server with multiple documentation sections that carry
 * web_order and web_default_open annotations, used to test sorting,
 * default-open, and multi-expand behaviour.
 */
export const serverWithMultipleDocumentation = setupTestServer(
  getServiceModelWithMultipleDocumentation,
  getHistoryLogsWithMultipleDocumentation,
  getInstanceDataWithMultipleDocumentation,
  getResources
);

export const emptyResourcesServer = setupTestServer(getResourcesEmpty);
