import { ResourceActionRunner } from "@inmanta/web-console-core";
import {
  useGetDesiredStateVersion,
  useGetDesiredStateVersions,
} from "@inmanta/web-console-core/Queries/Slices/DesiredState";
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
 * It isn't exported from the Dependency index: it imports queries, which import DependencyContext.
 * the versions from it.
 */
export const ResourceActionRunnerImpl: ResourceActionRunner = {
  useDeploy: () => useDeployFiltered(),
  useDryRun: () => useDryRunFiltered(),
  useModelVersions: () => useGetDesiredStateVersions(),
  useModelVersion: (version) => useGetDesiredStateVersion(version),
  useInstanceVersions: (serviceEntity, instanceId) =>
    useGetInstanceLogs(serviceEntity, instanceId).useOneTime(),
  useInstanceVersion: (serviceEntity, instanceId, instanceVersion) =>
    useGetInstanceLog(serviceEntity, instanceId, instanceVersion),
  useModelVersionForInstanceVersion: (instanceId, instanceVersion) =>
    useGetModelVersionForInstanceVersion(instanceId, instanceVersion),
};
