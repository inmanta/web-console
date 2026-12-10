[Index](./index.md)

# Folder structure

The goal is to have the general guidelines about what should go where, but still leave some freedom for developers.
(for example adding subfolders for a group of components should still be allowed, if it helps understanding the structure)

The agreement is to roughly follow the building blocks in the folder structure, but to also put the related files together into slices.
If a domain type is used by multiple slices, it should either be moved to the web-console core layer's `Domain/`, or alternatively the slices can also be merged.
So a slice is not necessarily a single page (it might be a smaller or larger unit as well).
A slice only has the layers it needs (see [Slices](#slices)).

The code lives in packages (composition architecture, #7451). A package is imported by its package name, e.g. `@inmanta/web-console-core/Queries/Slices/Resource`.

```
packages/
  core/src/ - @inmanta/web-console-core, the web-console core layer (no components)
    Contracts/ - All interfaces that represent a contract, including FeatureModule
    Domain/ - Entities
      GraphQL/ - The orchestrator's GraphQL schema and the query types codegen generates from it
    I18n/ - The words registry
    Language/ - Language extensions & isolated implementations
    Auth/ - The auth context and types
    Common/ - Shared data helpers (url state, attribute converters, ...)
    Queries/ - The React Query hooks for every server call, and their helpers
    Dependency/ - The dependency context and its default implementations
    Routing/ - Code related to routing and urls
    FormState/ - Helpers that turn service attributes into form fields
  ui/src/ - @inmanta/web-console-ui, domain-agnostic components used by more than one feature (or a feature and the shell), see [Shared components](#shared-components)
    Components/ - Including AppProviders, which builds the DependencyContext and wraps it around the modal and alert providers (ModalProvider, AppAlertProvider): the shell's Injector and the test helpers' MockedDependencyProvider render it
    Presenters/, Styles/, Utils/
  shell/src/ - @inmanta/web-console-shell, the app frame: header, sidebar, breadcrumbs, global providers, auth, startup
    Components/ - The app frame (header, sidebar, breadcrumbs, banners, blocking modal, initializer)
    Auth/ - The auth providers
    Slices/ - The shell's own pages: login, not found, notifications, status
    monaco.ts - The Monaco setup every app imports at startup (@inmanta/web-console-shell/monaco)
  test-utils/src/ - @inmanta/web-console-test-utils, common test data, mock implementations, testing utilities, test setup
  features/ - One folder per feature, imported as @inmanta/web-console-feature-<name>
    composer/src/ - The Instance Composer, drawn with React Flow (@xyflow/react) and laid out with dagre (@dagrejs/dagre)
      index.ts - composerFeature, its FeatureModule
      Components/Composer/ - The canvas, its shapes, sidebars and providers
      Slices/ - The composer pages: creator, editor, viewer
    environment/src/ - The environment pages: dashboard, settings, create environment
      index.ts - environmentFeature, its FeatureModule
      Components/ - The components several environment pages use: ImageUpload, InlineEditable
      Slices/ - The environment pages
    graphiql/src/ - The GraphiQL page, to explore the orchestrator GraphQL API
      index.ts - graphiqlFeature, its FeatureModule
      Slices/ - The GraphiQL page
    lsm/src/ - The Lifecycle Service Manager: catalog and service details, inventory and instance details, create/edit/duplicate, orders, events and diagnose
      index.ts - lsmFeature, its FeatureModule
      Components/ - The components several lsm pages use, e.g. ServiceInstanceForm, TreeTable, StateLabel
      Common/ - The non-component code several lsm pages use, e.g. StateUtils
      Slices/ - The lsm pages
    orchestration-engine/src/ - The Orchestration Engine: compile reports, desired state, compliance check, parameters
      index.ts - orchestrationEngineFeature, its FeatureModule
      Components/ - The components several orchestration engine pages use, e.g. DiffWizard, CompileWidget
      Slices/ - The orchestration engine pages
    resource-manager/src/ - The Resource Manager: resources and their details, discovered resources, agents, facts
      index.ts - resourceManagerFeature, its FeatureModule
      Slices/ - The resource manager pages
    user-management/src/ - The user management page: users, their passwords and roles
      index.ts - userManagementFeature, its FeatureModule
      Slices/ - The user management page
apps/
  oss/ - The OSS app, with the OSS features only: its Vite config (vite.config.ts) and index.html
    src/ - Its composition (app.ts: createApp with the features it ships), its entry (index.ts), config.js and tests
  web-console/ - The ISO app, with every feature: its Vite config (vite.config.ts) and index.html
    src/ - Its composition (app.ts: createApp with the features it ships and the shell options), its entry (index.ts), config.js and app-level tests
src/ - Only the global type declarations (typings.d.ts, vite-env.d.ts)
```

Every package and app is a Yarn workspace with its own `package.json`. Another package imports it through a `workspace:^` dependency, not a path alias. A new package needs:

- a `package.json` with its name (`@inmanta/web-console-...`), its edition (`"inmanta": { "edition": "oss" }`, or `"iso"` for a package only the ISO app may ship) and an `exports` block like the other packages: `"./*"` maps a deep import such as `@inmanta/web-console-core/Queries/Slices/Resource` to `src/Queries/Slices/Resource`, and `"."` maps the package name to `src/index.ts` (only for a package that has one; `ui` doesn't);
- a `workspace:^` dependency on it in every package that imports it, including the apps that ship it for a feature (`apps/web-console`, and `apps/oss` for an OSS feature), under `devDependencies` when only tests import it (like `test-utils`);
- its zone in `eslint.layers.js`;
- a `tsconfig.json` that extends `tsconfig.base.json` and references the projects of the packages it depends on, and an entry in the root `tsconfig.json`;
- a `yarn install` after adding or changing a `package.json`, so `yarn.lock` has its entry; CI installs with `--immutable` and fails without it.

Each package also lists the third-party packages it imports in its own `package.json`: `dependencies` for the code that ships, `devDependencies` for tests and test helpers. Two cases are easy to miss: a package also lists the required peer dependencies of what it uses (e.g. `oidc-client-ts` for `react-oidc-context`, `victory` for `@patternfly/react-charts`), and `test-utils` lists what its helpers import as `dependencies`, because other packages' tests run them. `yarn lint` checks this (`import/no-extraneous-dependencies`) and runs the Yarn constraints (`yarn.config.cjs`): every package uses the same version of a dependency, the GraphiQL packages are only allowed in the graphiql feature, and an OSS package never depends on an ISO one, directly or through other packages. The root `package.json` keeps the build, lint and test tools.

## Slices

A slice is a folder in a package's `Slices/`. It has two layers:

- `Core/`: its route (`Route.ts`), and the types and React contexts only this slice uses.
- `UI/`: its components, and the presenters and helpers that turn data into what they show.

There is no `Data/` layer. Next to `Core/` and `UI/`, a slice only has a `Test/` folder for its test fixtures and setup (see [Test fixtures](#test-fixtures)); tests sit next to the code they test.

A slice doesn't import another slice's `Core/` or `UI/` (only its route). Code that several slices of one feature share lives at the feature level: components in the feature's `Components/`, other code (contexts, helpers) in its `Common/`.

Names:

- A slice folder is named after its route kind (`Slices/Inventory` holds the `Inventory` route).
- Route params: `:service` is the service name, `:instanceId` is always the instance uuid, `:instanceDisplayName` its display identity.
- Props: a `ServiceModel` is `service`, a service name `serviceName`, an instance uuid `instanceId`. Props are camelCase, also when they carry an API field (`webTitle` for `web_title`); API payloads and domain types keep the API's snake_case.

## File names

- A file has the casing of its main export: the export named after the file, else its default export, else its only value export (next to its types).
  - PascalCase for a component, class, type/interface, namespace-style module, React context or factory with a PascalCase name: `ServiceInstanceForm.tsx`, `PositionTracker.ts`, `ServiceModel.ts`, `PageSize.ts`, `ModalContext.ts`, `PrimaryRouteManager.ts`.
  - camelCase for a function or value: `words.ts`, `useTicker.ts`, `stateUtils.ts`, `layoutConfig.ts`.
  - camelCase for a file without a single main export: only types and none named after the file, several exports, or no exports (`agentFilter.ts`, `inlineEditButtons.tsx`, `extensions.ts`).
- These names stay as they are: `index.ts`, a slice's `Core/Route.ts` and `UI/Page.tsx`, `messages.ts`, `linkedRoutes.ts`, and the files of a `Test/` folder (see [Test fixtures](#test-fixtures)).
- Folders keep their names; the rule is about files.
- A test is `<file>.test.ts(x)`, next to the file it tests and named after it.
- A file is `.tsx` only when it has JSX.
- Files are UTF-8 without a byte-order mark.

`yarn check-file-names` (run by CI) checks the `.test` suffix, `.tsx` only with JSX and the byte-order marks. `scripts/mechanical-renames.js` applies all of them (`node scripts/mechanical-renames.js <spec|tsx|bom|casing>`): it renames the files with `git mv` and updates the imports.

## List pages

A page that lists entities in a paginated table (agents, compile reports, desired states, facts, parameters, resources, ...) follows one recipe. For a table named `<X>Table`, the page's folder (the slice's `UI/`, or the page's own folder like `ResourcesPage/`) has, directly in it:

- `Page.tsx`: keeps the pagination, filter and sort in the url with `usePaginatedTable` (`usePaginatedTableWithMultiSort` for a multi-column sort), calls the query, and renders a `PageContainer` in every state (loading, error, empty, success), so the title is always there. It passes the table the items of the response (`<FactsTable facts={data.data} sort={sort} setSort={setSort} />`).
- The columns and the sortable ones: `<x>TableColumns.ts` with `create<X>TableColumns`, built with `createTableColumns`, when the table shows the items as they are (`factsTableColumns.ts`); `<x>TablePresenter.ts` with `create<X>TablePresenter`, built with `createTablePresenter`, when a response item first becomes a row (`createRows`).
- `<X>Table.tsx`, `<X>TableRow.tsx`: the table and one row. The table builds its columns or presenter once (`useMemo`), and its rows with the presenter's `createRows`.
- `<X>TableControls.tsx`: the toolbar above the table (pagination, filter toggle). Either way it stays in view while the table scrolls, because the table scrolls in its own area: at the top of the `PageContainer`'s content, or in its `toolbar`, which puts it in the title section, outside the scrolling content (DesiredStateDetails, DiscoveredResources, Resources).
- `FilterWidget/`: the filter form in the `FilterDrawer`.

Other components of the page can go in a `Components/` folder next to them.

The filter type (`Filter`, and `SortKey` when the sort is typed) is defined once, in the web-console core layer's `Domain/` (`Domain/<entity>Filter.ts`, or the entity's namespace like `Resource.Filter`): the query takes it, and the page and its filter widget import it from there. A filter flag only the page uses (like `disregardDefault`) goes in an extended type next to it (`FilterWithDefaultHandling`).

## Queries

Every React Query hook for a server call (query or mutation) lives in the web-console core layer (`packages/core/src/Queries`), however many slices use it. A slice imports it from there; it never defines its own. The one exception is the shell's `DatabaseAuthProvider`, which renews its token (`/api/v2/login/renew`) with a plain `fetch`.

## Shared components

`ui` holds components that more than one feature (or a feature and the shell) uses, and they stay domain-agnostic: a `ui` component never imports a query or mutation from the web-console core layer. It gets its data and its actions through props. Domain types (`@inmanta/web-console-core/Domain`) are fine.

A shared component that loads its own data, because its callers can't (it renders itself recursively, or several features render it), gets that data access from the `DependencyContext` instead: a small contract in the web-console core layer's `Contracts/`, whose implementation in `Dependency/` calls the queries and is provided by the shell's `Injector` (and by `MockedDependencyProvider` in tests). `FileBlock` uses `fileFetcher`, `FieldInputs` uses `formFieldData`, the model version selects (`VersionSelect`'s `useModelVersionOptions`) use `modelVersionSource`, and `ResourceActions` uses `resourceActionRunner` for its actions and the instance versions. `yarn lint` fails when `ui` imports from `@inmanta/web-console-core/Queries`.

The `DependencyContext` exists for separation of concerns: `ui` states what it needs, the shell decides where it comes from. A new contract is only added when a shared `ui` component needs server data, its callers can't pass it as props, and more than one feature renders it. Otherwise the data comes through props, or the component lives in its feature and uses the queries directly. A contract covers one component's needs, not a general data service.

## Builds and tests

Each app has its own Vite config, `apps/<app>/vite.config.ts`. It builds on `appConfig` from `vite.shared.ts` at the root (React, the global constants, the shared assets, Monaco, the dev server and the build settings) and adds the Vite plugins of the features it ships: a feature that needs Vite settings exports a plugin as `<package>/vite` (`vite.js`, plain JavaScript so Node loads it in any Vite config), like GraphiQL's. A feature loaded at runtime uses its plugin in its own build instead: the composer's plugin (its canvas chunk) is used by `packages/features/composer/vite.config.ts`, and the ISO app only adds it to its dev server and the tests, which load the composer from its source. The root scripts run the apps' scripts: `yarn build` and `yarn start` the ISO app's, which builds to `dist/` at the root, with the composer's separate build (`packages/features/composer/vite.config.ts`, loaded at runtime) next to it; `yarn build:oss` and `yarn start:oss` the OSS app's, which builds to `dist-oss/` at the root. The npm package ships both folders: the ISO orchestrator installs `dist/`, the OSS orchestrator `dist-oss/`.

`vitest.config.ts` at the root has one Vitest project per package, named after it (`core`, `feature-lsm`, ...). `yarn test` runs them all, `yarn test --project feature-lsm` one of them.

## Type checking

`yarn tsc` builds the TypeScript project references (`tsc -b`): every package is its own project, and the declarations it generates go to `.tsbuild/`. `core` and `ui` have two projects, `tsconfig.src.json` for their code and `tsconfig.test.json` for their tests, because their tests use `test-utils`, which depends on them. A project's `references` must match the workspace dependencies in its `package.json`; TypeScript itself doesn't enforce that (an import of a package that isn't referenced compiles that package's source into the program), so `yarn tsc` checks it first (`scripts/check-project-references.js`).

The words and routes registries (`WordsRegistry`, `RouteRegistry`) are filled through declaration merging, and a project only sees the declarations of the files it loads:

- A package whose code uses the words of `ui` imports them in its `messages.ts`: `import type {} from "@inmanta/web-console-ui/messages";`.
- A package that names a route of another feature, for a link or as a parent page, declares that route in `src/linkedRoutes.ts` with the same params as the feature that owns it (in `src/testTypes.ts` when only the tests of `core` or `ui` name it). `yarn tsc` checks those declarations against the owners (`scripts/check-linked-routes.js`).

TypeScript 7's incremental build can keep a stale error after a declaration in another file changes. It happened once while setting this up: after routes were added to core's `testTypes.ts`, the core tests that use them kept reporting them as unknown until the build info was removed. If `yarn tsc` reports an error that doesn't match the code, run `yarn clean` (which removes `.tsbuild/`) and try again.

## Test fixtures

- A slice keeps its fixtures and test setup (mock data, MSW servers, setup wrappers, test queries) in a `Test/` folder, next to `Core/` and `UI/`. Code outside a slice does the same: a `Test/` folder next to that code, e.g. `Components/Composer/Test/` or `Queries/Slices/ServiceInstance/GetInstanceWithRelations/Test/` in the web-console core layer.
- `Test/` holds no tests: a test sits next to the code it tests.
- File names in a `Test/` folder:
  - fixtures go in `mockData.ts`, or, when there are several fixture files, each is named after what it holds (`resourceDetails.ts`, `serviceModels.ts`);
  - setup wrappers and providers go in `testSetup.ts(x)`;
  - MSW handlers go in `mockServer.ts`;
  - any other test helper is named after what it holds (`resourceListQueries.ts`).
- Fixtures that several packages use live in `packages/test-utils/src/Data`, test helpers in `packages/test-utils/src/Utils`. `test-utils` can't depend on a feature, so a feature's fixtures stay in the feature, and another package's tests import them from there (the ISO app's tests use `InstanceDetails/Test`).
- No fixtures in source folders (`Core/`, `UI/`, `Common/`, `Domain/`).
- Fixture exports are camelCase and say what they hold: `agentsResponse`, `pendingDryRun`, `unreadNotification`, not `data` or `response`. In a shared set of entities in test-utils (`Service`, `ServiceInstance`, `Environment`), `a` is the generic one a test uses when any will do (`Service.a`); a variant that differs in a way a test depends on is named after that trait (`Environment.halted`). The existing `b`–`e` variants get a name when someone works on the tests that use them.
- ESLint treats every file in a `Test/` folder as test code (`testFiles` in `eslint.config.js`), and code that ships can't import from one (`importBoundaryZones` in `eslint.layers.js`).
