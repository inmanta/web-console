[Index](./index.md)

# Data

The web console talks to the orchestrator through [React Query](https://tanstack.com/query/latest) (see the [ADR](../adr/0000-query-managment-v2.md)). Every server call is a React Query hook in the web-console core layer, `packages/core/src/Queries`; the features and the shell import those hooks and never call the API on their own. The one exception is the shell's `DatabaseAuthProvider`, which renews its token (`/api/v2/login/renew`) with a plain `fetch`. (The shell's `loadManifestEntry` also uses `fetch`, but for the composer's static `composer-manifest.json`, an asset rather than an API call.)

## Domain types

The types of the data the API returns live in `packages/core/src/Domain`, as plain data structures (`Domain/Agent`, `Domain/ServiceInstanceModel`, ...). The GraphQL query types are generated, see [GraphQL queries](../notes.md#graphql-queries).

## Queries

`packages/core/src/Queries/Slices/<Slice>/<Query>/` holds one hook, e.g. `Slices/Agents/GetAgents/useGetAgents.ts`. A query hook returns an object with one hook per way to fetch:

- `useOneTime`: fetches once.
- `useContinuous`: refetches every `REFETCH_INTERVAL` (5 seconds, `Queries/Helpers/globals.ts`). It may stop once its data is final, e.g. `useGetCompileDetails` stops when the compile has completed.
- `useInfiniteScroll`, `useOneTimeNoRefetch`, `useContinuousNoRefetch` where a page needs them.

Five hooks return the query result directly instead: `useGetDesiredStateVersion`, `useGetDesiredStateVersions` (an infinite query), `useGetGraphQLSchema`, `useGetModelVersionForInstanceVersion` and `useGetInstanceLog`.

```ts
const { data, isError, isSuccess } = useGetAgents().useContinuous({ pageSize, currentPage });
```

The request helpers in `Queries/Helpers/requestHooks.ts` (`useGet`, `usePost`, `usePut`, `usePatch`, `useDelete`, and their `WithoutEnv` variants) add the base url, the auth headers and the environment header, and turn a failed response into a `CustomError` with its status.

## Query keys

Each query has a `KeyFactory` (`Queries/Helpers/KeyFactory`) that builds its query keys from a slice key and a query key:

```ts
export const getAgentKey = new KeyFactory(SliceKeys.agents, "get_agent");

queryKey: getAgentKey.list([...params]);
```

`root()` covers every key of that query and `slice()` every query of the slice, so a mutation can invalidate or refetch all of them without repeating key strings.

## Mutations

A mutation is a hook in the same `Slices/` folders that wraps `useMutation`; most also take `UseMutationOptions`. Two patterns exist, about half each:

- The hook invalidates or refetches the queries whose data it changed in its own `onSuccess`, through their `KeyFactory`:

  ```ts
  onSuccess: () => {
    client.refetchQueries({ queryKey: getAgentKey.root(), type: "active" });
  },
  ```

- The hook has no `onSuccess` and the caller passes one. For example, `HaltButton` passes `onSuccess` to `useHaltEnvironment` and calls `client.refetchQueries()` there.

A component calls `mutate` and reads `isPending`, `isError` and `error` from the result.
