import { ResourceActionRunner } from "@inmanta/web-console-core";
import {
  useDeployFiltered,
  useDryRunFiltered,
  useGetModelVersionForInstanceVersion,
} from "@inmanta/web-console-core/Queries/Slices/Resource";
import {
  useGetInstanceLog,
  useGetInstanceLogs,
} from "@inmanta/web-console-core/Queries/Slices/ServiceInstance";

/**
 * The ResourceActionRunner the app provides: it runs the resource actions on the server and loads
 * the instance versions from it.
 * It isn't exported from the Dependency index: it imports queries, which import DependencyContext.
 */
export const ResourceActionRunnerImpl: ResourceActionRunner = {
  useDeploy: () => useDeployFiltered(),
  useDryRun: () => useDryRunFiltered(),
  useInstanceVersions: (serviceEntity, instanceId) =>
    useGetInstanceLogs(serviceEntity, instanceId).useOneTime(),
  useInstanceVersion: (serviceEntity, instanceId, instanceVersion) =>
    useGetInstanceLog(serviceEntity, instanceId, instanceVersion),
  useModelVersionForInstanceVersion: (instanceId, instanceVersion) =>
    useGetModelVersionForInstanceVersion(instanceId, instanceVersion),
};
