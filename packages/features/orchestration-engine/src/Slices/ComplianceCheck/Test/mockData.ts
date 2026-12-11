import { DryRun, DryRunReport } from "@inmanta/web-console-core";
import { ServiceInstance } from "@inmanta/web-console-test-utils";
import { resources } from "@inmanta/web-console-test-utils/Data/desiredStateDiff";

export const filteredAgent = "internal";
export const filteredInstanceLabel = "cpe-east-2";

export const pendingDryRun: DryRun = {
  id: "3eab9e22-4166-4145-80a8-587ccee4a9fc",
  environment: "040687c1-9ad6-4ebc-b146-513760ee4517",
  model: 32,
  date: "2022-02-09T17:45:21.609693",
  total: 23,
  todo: 23,
  resource_filter: null,
  context: null,
};
export const filteredDryRun: DryRun = {
  id: "a35064a3-42c1-4723-b60c-7e5942cad753",
  environment: "040687c1-9ad6-4ebc-b146-513760ee4517",
  model: 32,
  date: "2022-02-09T16:58:17.098544",
  total: 10,
  todo: 0,
  resource_filter: {
    isOrphan: false,
    agent: { eq: [filteredAgent] },
    resourceType: { contains: ["%File%"] },
    compliance: { eq: ["NON_COMPLIANT"] },
  },
  context: { web_instance_labels: {} },
};
// A report from a server that doesn't store dry run contexts, which leaves context out.
export const dryRunWithoutContext: DryRun = {
  id: "0d88ed3a-e2ee-4590-a127-1d587f5824a3",
  environment: "040687c1-9ad6-4ebc-b146-513760ee4517",
  model: 32,
  date: "2022-02-09T16:50:33.721474",
  total: 4,
  todo: 0,
  resource_filter: null,
};

const pendingFilteredDryRun: DryRun = {
  id: "086b2488-326f-4c6a-a5f4-a5843cb19346",
  environment: "040687c1-9ad6-4ebc-b146-513760ee4517",
  model: 32,
  date: "2022-02-09T16:50:10.785976",
  total: 100,
  todo: 2,
  resource_filter: {
    modelVersion: 32,
    serviceEntity: [ServiceInstance.a.service_entity],
    serviceInstance: [ServiceInstance.a.id],
  },
  context: { web_instance_labels: { [ServiceInstance.a.id]: filteredInstanceLabel } },
};

export const dryRuns = [filteredDryRun, dryRunWithoutContext, pendingFilteredDryRun];

export const dryRunsResponse: { data: DryRun[] } = {
  data: dryRuns,
};

export const reportResponse: { data: DryRunReport } = {
  data: {
    summary: pendingDryRun,
    diff: resources,
  },
};
