[Index](./index.md)

# Environment data

The selected environment is used in three places:

- the requests: the request helpers send its id in the `X-Inmanta-Tid` header (see [Data](./design/data.md));
- the UI: the header shows which environment is selected, and the sidebar whether it is halted;
- the url: the `env` search parameter, so a link opens the same environment.

## EnvironmentHandler

The `EnvironmentHandler` (contract in `packages/core/src/Contracts/EnvironmentHandler.ts`, implementation in `packages/core/src/Dependency/EnvironmentHandler.ts`) is reached through `DependencyContext` and holds the selected environment:

- The shell's `Initializer` fetches the environment previews with `useGetEnvironmentPreview().useContinuous()` and passes them to `setAllEnvironments`.
- The handler picks the selected environment from the `env` search parameter (`determineSelected`). Only when the url has no `env` parameter does it fall back to the last selected environment, which it keeps in local storage. `set` changes the parameter.
- `useSelected`, `useId`, `useName` and `useAll` return the selected environment and the list. `useIsHalted`, `useIsCompiling` and `useIsExpertModeEnabled` read the selected preview, so they update with the continuous query.
- `useIsServerCompileEnabled` and `useIsProtectedEnvironment` read the environment settings (`useGetEnvironmentSettings`, fetched once). A setting without a value falls back to its definition's default. Only boolean settings are supported.

The handler doesn't change an environment: halting, resuming and editing are mutations in `Queries/Slices/Environment`.
