import { useContext } from "react";
import { UseQueryResult, keepPreviousData, useQuery } from "@tanstack/react-query";
import type { Resource } from "@inmanta/web-console-core";
import { DependencyContext } from "@inmanta/web-console-core/Dependency";
import { graphql } from "@inmanta/web-console-core/Domain/GraphQL/generated";
import { useGraphQLRequest, REFETCH_INTERVAL } from "@inmanta/web-console-core/Queries/Helpers";
import { KeyFactory, SliceKeys } from "@inmanta/web-console-core/Queries/Helpers/KeyFactory";

/** The largest page the orchestrator returns. */
const PAGE_SIZE = 1000;

const GET_INSTANCE_RESOURCES_QUERY = graphql(`
  query GetInstanceResources($filter: ResourceFilter!, $first: Int, $after: String) {
    resources(filter: $filter, first: $first, after: $after) {
      pageInfo {
        hasNextPage
        endCursor
      }
      edges {
        node {
          resourceId
          resourceType
          agent
          resourceIdValue
          requiresLength
          state {
            isDeploying
            lastHandlerRun
            compliance
            blocked
            lastHandlerRunAt
            isOrphan
          }
        }
      }
    }
  }
`);

interface GetInstanceResources {
  useContinuous: () => UseQueryResult<Resource.Resource[], Error>;
}

/**
 * React Query hook to fetch the resources of a service instance at one of its versions, sorted
 * by resource id. Fetches every page, so the list is complete. Empty when the desired state of
 * that version was never exported, or the scheduler hasn't processed that export yet.
 *
 * @param {string} instanceId - the service instance id
 * @param {number} instanceVersion - the version of the service instance
 *
 * @returns {GetInstanceResources} An object containing the different available queries.
 * @returns {UseQueryResult<Resource.Resource[], Error>} returns.useContinuous - Fetch the resources with a recursive query with an interval of 5s.
 */
export const useGetInstanceResources = (
  instanceId: string,
  instanceVersion: number
): GetInstanceResources => {
  const { environmentHandler } = useContext(DependencyContext);
  const env = environmentHandler.useId();
  const execute = useGraphQLRequest();

  const fetchAll = async (): Promise<Resource.Resource[]> => {
    const resources: Resource.Resource[] = [];
    let after: string | undefined;

    do {
      const { resources: page } = await execute(GET_INSTANCE_RESOURCES_QUERY, {
        filter: { environment: env, serviceInstance: [instanceId], instanceVersion },
        first: PAGE_SIZE,
        after,
      });

      // TODO: https://github.com/inmanta/inmanta-core/issues/11186 the schema types state and its
      // fields looser than the orchestrator returns them.
      resources.push(...(page.edges as Resource.RawResource[]).map((edge) => edge.node));
      after = page.pageInfo.hasNextPage ? (page.pageInfo.endCursor ?? undefined) : undefined;
    } while (after);

    return resources;
  };

  return {
    useContinuous: (): UseQueryResult<Resource.Resource[], Error> =>
      useQuery({
        queryKey: getInstanceResourcesKey.single(instanceId, [String(instanceVersion), env]),
        queryFn: fetchAll,
        refetchInterval: (query) => (query.state.error ? false : REFETCH_INTERVAL),
        placeholderData: keepPreviousData,
      }),
  };
};

export const getInstanceResourcesKey = new KeyFactory(
  SliceKeys.serviceInstance,
  "get_instance_resources"
);
