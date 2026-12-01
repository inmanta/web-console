import type { DeployAgentsAction } from "../Domain/Agent";
import type { DesiredStateVersion } from "../Domain/DesiredStateVersion";
import type { DryRunContext, StartedDryRun } from "../Domain/DryRun";
import type { InstanceLog } from "../Domain/HistoryLog";
import type { ResourceActionFilter } from "../Domain/ResourceActionFilter";
import type {
  UseInfiniteQueryResult,
  UseMutationResult,
  UseQueryResult,
} from "@tanstack/react-query";

/**
 * What a deploy or repair of the resources matching a filter is started with.
 */
export interface DeployRequest {
  method: DeployAgentsAction;
  filter: ResourceActionFilter;
}

/**
 * What a dry run of the resources matching a filter is started with, and the context stored with
 * it for its report.
 */
export interface DryRunRequest {
  filter: ResourceActionFilter;
  context?: DryRunContext | null;
}

/**
 * What the `ui` ResourceActions run and load: the deploy, repair and dry run of the resources
 * matching a filter, and the model and instance versions a dry run can pick. The shell provides
 * the implementation, which calls the server.
 */
export interface ResourceActionRunner {
  /** Deploys or repairs the resources matching a filter. */
  useDeploy(): UseMutationResult<void, Error, DeployRequest>;

  /** Starts a dry run on the resources matching a filter; resolves to the new dry run. */
  useDryRun(): UseMutationResult<StartedDryRun, Error, DryRunRequest>;

  /** The model versions of the environment, newest first, page by page. */
  useModelVersions(): UseInfiniteQueryResult<DesiredStateVersion[], Error>;

  /** One model version, or null when there is none. Doesn't fetch until the version is known. */
  useModelVersion(version: number | undefined): UseQueryResult<DesiredStateVersion | null, Error>;

  /** The versions of a service instance, newest first, page by page. */
  useInstanceVersions(
    serviceEntity: string,
    instanceId: string
  ): UseInfiniteQueryResult<InstanceLog[], Error>;

  /** One version of a service instance, or null when there is none. */
  useInstanceVersion(
    serviceEntity: string | undefined,
    instanceId: string | undefined,
    instanceVersion: number | undefined
  ): UseQueryResult<InstanceLog | null, Error>;

  /** The model version one instance version maps to, or null when it has none. */
  useModelVersionForInstanceVersion(
    instanceId: string | undefined,
    instanceVersion: number | undefined
  ): UseQueryResult<number | null, Error>;
}
