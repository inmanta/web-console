[Index](./index.md)

# Notes

## ARIA role `cell` vs `gridcell`

When querying the **DOM** during testing with **happy-dom**, it is sometimes not obvious what `role` is assigned to an element.  
Usually we use Chrome Devtools to lookup an element and find its `role`.  
For the `td` element, the `role` assigned to it by Chrome was `gridcell`.  
But in **happy-dom** the `role` assigned to the element was `cell`.
This might save some time and frustrations in the future.

## Bypass CORS issues

When for some reason you get CORS during local development, you can bypass this with a proxy.  
`local-cors-proxy` is a simple tool that let's you do just that. (<https://www.npmjs.com/package/local-cors-proxy>)

```bash
lcp --proxyUrl [API_BASE_URL]
```

This is however only a temporary solution. You should fix the cors problem... I mean core problem.

## happy-dom & screen width

Vitest runs the unit tests in happy-dom. `packages/test-utils/src/setup.ts` sets the window innerWidth and innerHeight to 1300 x 800.
So during a test, the application is basically rendered in memory in a window with dimensions 1300 x 800.
When writing a test for a component that behaves diffently based on screen width, remember the default dimensions.
You can change the dimensions by setting the window properties and triggering a resize event.

```ts
// Change the viewport to 500px.
window = Object.assign(window, { innerWidth: 500 });

// Trigger the window resize event.
window.dispatchEvent(new Event("resize"));
```

## happy-dom & styles

PatternFly's CSS isn't loaded in unit tests, so a `var(--pf-t--…)` token resolves to nothing. When a test asserts on a style that uses a token, call `definePatternFlyToken(token)` from `@inmanta/web-console-test-utils/Utils` at the start of the test.

`expect(el).not.toHaveStyle(...)` passes on its own when happy-dom's CSS parser drops the expected declaration. Always pair a negative style assertion with a positive one on the same value, as `StatusButton.test.tsx` does.

## Composing an app

An app is the shell plus a list of features, composed with `createApp` from `@inmanta/web-console-shell` (see `apps/web-console/src/app.ts`):

```ts
export const app = createApp({
  features: [environmentFeature, lsmFeature, resourceManagerFeature],
  shell: {
    // How users log in. Defaults to "from-config": window.auth from config.js.
    auth: "from-config",
    sidebar: {
      groupOrder: ["resourceManager"], // groups shown first; the others follow in their default order
      hiddenEntries: ["Agents"], // entries left out of the sidebar; their pages stay reachable
      appLinks: [
        { group: "environment", label: "Documentation", href: "https://docs.inmanta.com" },
      ],
    },
  },
});
```

`createApp` adds the shell's own pages (status, notifications) in front of the features and builds the routes, pages and sidebar from them. Nothing starts until `app.render(element)` is called, so tests can look at `app.features` and `app.routes` without starting the app. Leaving `shell` out uses the shell's defaults.

There are two apps: `apps/oss`, the open-source web console with the OSS features, and `apps/web-console`, the ISO web console with every feature. Each one is its own composition, so the ISO features (lsm and the composer) are not in the OSS app's dependencies, install or bundle. Every package declares its edition in its `package.json` (`"inmanta": { "edition": "oss" }` or `"iso"`), and a Yarn constraint (`yarn.config.cjs`) fails when an OSS package depends on an ISO one, directly or through other packages. A new feature declares its edition, and goes in the OSS app too when it is OSS.

The settings both apps share live outside them: the Vite settings in `vite.shared.ts` (`appConfig`) and the Monaco setup in the shell (`@inmanta/web-console-shell/monaco`). An app's `vite.config.ts` only adds the Vite plugins of its features.

### Features loaded at runtime

A feature is always a `FeatureModule`. An app either bundles it (`features`), or loads it at runtime from a separate build (`runtimeFeatures`), so a deployment can leave it out or install it later, like the composer. The feature itself is the same either way:

```ts
createApp({
  features: [environmentFeature, lsmFeature],
  runtimeFeatures: [
    {
      id: "composer",
      load: () => loadManifestEntry("./composer-manifest.json"),
    },
  ],
});
```

The shell loads them once the server status is known, before it shows the pages. A runtime feature can also have `isEnabled: (orchestratorProvider) => boolean`, to only fetch it when the server status calls for it; the composer doesn't, because it also has something to show without its licence. The separate build's entry module exports a `RuntimeFeatureEntry` (`@inmanta/web-console-core`): the `feature`, and `singletons: getSingletons()`.

- A feature that fails to load (e.g. it isn't installed, or doesn't answer within 15 seconds), or whose module isn't its entry (a `RuntimeFeatureEntry` with the same `id`), is left out: the app starts without it.
- A feature with another `version` than the app is left out with a version mismatch notice.
- A build with its own copy of React, React Router or the web-console core layer (other `singletons` than the app's) would read other contexts than the app. In development that stops the app with an error; in production the feature is left out with an error in the console.
- Its routes, sidebar entries, contributions and messages are added like those of the bundled features. Its pages render in the catch-all route (`RuntimeFeatureRoutes`, inside the same page frame), so unlike the other pages they don't match a url whose decoded path contains a newline.

The ISO app loads the composer this way. The composer has its own Vite config (`packages/features/composer/vite.config.ts`), which builds `src/entry.ts` into `packages/features/composer/dist/`. Its files all start with `composer-`, in one folder: the orchestrator serves every file of the web console by its name from one folder. The entry's name has a hash (`composer-feature.<hash>.js`), and the build writes `composer-manifest.json`, which names it. The ISO app's build runs it first, gets an import map that provides the composer with the app's modules (`composerSharedModules`), and copies the composer's files next to its own. The app fetches the manifest with `cache: "no-store"` and imports the entry it names (`loadManifestEntry` in the shell), so a replaced composer is never served from the browser's cache, even when the server answers with the ETag of the file it replaced. So:

- `dist/` as built ships with the composer;
- without the `composer-*` files, the app starts without it;
- copying the `composer-*` files of `packages/features/composer/dist/` into the web console's folder installs it later, for the same version.

The dev server and the tests resolve `composer/feature` to the composer's source instead, like a bundled feature.

`yarn cypress-test:ship-modes` checks these modes end to end (`cypress/e2e/ShipModes`) on the orchestrator's container, or on the folder in `WEB_CONSOLE_DIR`. It switches modes with `scripts/composer-ship-mode.js` (`yarn composer-ship-mode <mode>`): `without` removes the `composer-*` files, `combined` copies them in again (also how it installs the composer later), and `mismatch` builds the composer a second time with another version (`COMPOSER_VERSION_OVERRIDE`, one extra composer build of a few seconds) into a temporary folder and copies those files in. The rest of the end-to-end tests run on `dist/` as built, with the composer. After an aborted run, `yarn composer-ship-mode combined --container inmanta_orchestrator` restores the orchestrator's web console.

## Features and routes in tests

Tests follow the same import boundaries as the code they test (see `eslint.layers.js`), and may also import `@inmanta/web-console-test-utils`. A feature's tests only depend on that feature:

- `MockedDependencyProvider` registers no features by default. Pass the test's own feature, e.g. `renderWithProviders(ui, { features: [lsmFeature] })`.
- For a link to a page of another feature or of the shell, add a stub route: `renderWithProviders(ui, { routes: [...getFeatureRoutes([lsmFeature]), stubRoute("CompileDetails")] })`. Its path and parent come from `stubbedRoutes` in `test-utils`, which `apps/web-console/src/appStubRoutes.test.ts` checks against the app's routes. Add a route there when a test needs one that isn't listed.
- `MockedDependencyProvider`, and so `renderWithProviders`, already provides the modal and alert providers.
- Mock data that several features use lives in `@inmanta/web-console-test-utils/Data`.
- A test that needs several features together, like the composer's actions on lsm's pages, is an app-level test next to `apps/web-console/src/app.ts`.
- The lint rule only sees `import` statements. Keep the paths in `vi.mock`, `vi.importActual` and `typeof import()` within the same boundaries.

`apps/web-console/src/test-setup.ts` holds the setup that depends on the app's features, like registering every feature's messages. A feature's own global mocks go in a setup file of that feature.

## CI

These Jenkins jobs run from this repository:

- `Jenkinsfile`, on every branch: `yarn install --immutable`, the checks, `yarn build:ci` (the ISO app with the composer next to it, the composer's own build and the OSS app, all stamped with the version in `package.json`, which `yarn check-dist-versions` checks), `yarn check-no-cdn` over every build, the unit tests and the ISO end-to-end tests. `yarn codegen:check` fails the build when the generated query types don't match the committed schema (see [GraphQL queries](#graphql-queries)).
- `jenkins/Jenkinsfile.nightly-graphql-schema`, every night on master and the iso branches, as the multibranch job `web-console-nightly-graphql-schema`: pulls the GraphQL schema from a fresh orchestrator (`yarn codegen:schema`), logs how it differs from the committed one, then removes the orchestrator and runs `yarn codegen:check`. When the generated query types no longer match, the build is unstable, so the drift shows on the build monitor without failing any branch. An orchestrator that doesn't come up fails the build.
- `jenkins/Jenkinsfile.nightly-ship-modes`, every night on master and the iso branches: the ISO end-to-end tests once per ship mode of the composer (combined, without, mismatch), then `yarn cypress-test:ship-modes`, each on a fresh orchestrator.
- `jenkins/Jenkinsfile.nightly-auth`, every night on master and the iso branches, as one multibranch job per authentication method: `keycloak-e2e-test` (Keycloak), `oidc-e2e-test` (OIDC) and `frontend-local-auth` (local authentication). The job's name picks the method of the nightly runs; the `AUTH_METHOD` parameter picks another one for a run started by hand. A job with another name needs `AUTH_METHOD`. Each runs the method's end-to-end tests on a fresh OSS orchestrator set up for it (`yarn install:orchestrator:<method>`), with the OSS app's build (`dist-oss/`, `yarn update:dist:oss`), the one the OSS orchestrator ships.
- `jenkins/Jenkinsfile.nightly-oss-e2e`, every night on master and the iso branches, as the multibranch job `web-console-nightly-oss-e2e`: the tests of the OSS packages with only the OSS app's setup (`yarn test:oss`), so an OSS package that needs something only an ISO feature registers, like its messages, fails; then the OSS end-to-end tests (`yarn cypress-test:oss`) on a fresh OSS orchestrator with the OSS app's build (`yarn install:orchestrator:ci` with the OSS arguments installs `dist-oss/`; `yarn update:dist` would put the ISO app back).

Every run that starts an orchestrator (the main job's Cypress stage and each run of the nightly jobs) takes the lock `orchestrator-<agent>` (Lockable Resources), since they all use the same container names on the agent.
Each run calls `shell-scripts/clear-server.sh` (`yarn kill-server`, but without yarn, so it also works when yarn doesn't) before its setup and again when it ends, also when it fails or times out; a failing cleanup marks the build unstable. It removes the Compose project `local-setup` (containers, network and volumes) and `temp/`, so it only removes what our setups created, never other containers on the agent. Then `shell-scripts/report-orchestrator-conflicts.sh` lists, in the log, whatever else on the agent still holds a container name, port or the network range the setup needs, with its status, Compose project and folder, so a setup that fails on a conflict shows who holds it. It removes nothing.

## Unused code

`yarn knip` reports unused files, exports and dependencies. CI runs it with the other checks. Its config is `knip.jsonc`:

- `includeSubpathExports` makes knip check the files behind the packages' `"./*"` exports. Without it, every file of a package is an entry, so knip never reports its files or exports as unused.
- Files that only declare routes for the type check (`linkedRoutes.ts`, `testTypes.ts` and the app's `featureRoutes.ts`) are entries: the tsconfig includes them, but no file imports them.

When it reports an export that only its own file uses, drop the `export`; when nothing uses it, delete it. When code uses something in a way knip doesn't see, such as a package only a `vi.mock` uses or one a config names in a string, add it to the ignores in `knip.jsonc` with the reason. For a single export that is used that way, tag it `/** @public */` instead, next to a comment that says what uses it (as in `packages/shell/src/monaco-workers.ts`).

## GraphQL queries

Every GraphQL query in `packages/core` (web-console-core) is written with `graphql()` from `@inmanta/web-console-core/Domain/GraphQL/generated`, and `useGraphQLRequest` runs it. Codegen generates the types of its variables and result from the orchestrator's schema in `packages/core/src/Domain/GraphQL/schema.graphql`. `graphql.config.ts` configures it. For autocomplete, validation and the schema's descriptions on hover inside `graphql()`, install the "GraphQL: Language Feature Support" extension in VS Code or the GraphQL plugin in JetBrains editors; both read the same file.

- `yarn codegen` generates the types after you add or change a query. `yarn codegen:watch` keeps doing so while you work.
- `yarn codegen:schema [url]` pulls the schema from a running orchestrator (default `http://localhost:8888`). Run it, then `yarn codegen`, when the orchestrator's schema changed.
- `yarn codegen:check` fails when the generated types don't match the queries and the committed schema, without writing them. Every CI build runs it; the nightly job `web-console-nightly-graphql-schema` runs it after pulling the schema from an orchestrator (see [CI](#ci)).

The generated files and the schema are committed. Don't edit them by hand.

## Minimum browser versions

We decided to use the last 2 versions of the following browsers: Chrome, Firefox, Safari, Edge.
The main reasons for this are:

- Patternfly, the component library we use also only supports these browsers
- improving security
- keeping up to date with the new developments of the browser APIs

Since we only support these browser versions, the target of the typescript compiler is also set to ES2020.

## Accepted peer dependency warnings

`yarn install` warns about these on purpose:

- `monaco-editor` 0.58 for `monaco-graphql` 2.0.1, which asks for `<0.58.0`. GraphiQL already widened that range to `<0.59.0` on `main` (graphql/graphiql#4802) but hasn't released it, and `@graphiql/react` 1.3.0 already allows 0.58. The only breaking change in 0.58 is that hovers and suggestion details no longer load remote images. Drop this entry once a `monaco-graphql` release has the wider range (#8403). This covers 0.58 only: `@graphiql/react` depends on `monaco-editor` `<0.59.0` itself, so a 0.59 bump would install a second Monaco until GraphiQL allows it.

## Support archive

The orchestrator builds the support archive (`/api/v2/support`). The app saves the zip it returns with [file-saver](https://www.npmjs.com/package/file-saver) (`PrimaryFileManager`).

## Using a `<Link />` component vs `useNavigateTo()`

You should always try to use the `<Link />` component because this actually creates an anchor element in the html.
This allows right clicking the link and other browser behaviour.

You should only use `useNavigateTo` when you need to programmatically change the url.

## Package cleanup

We publish the packages of new development versions to the github package registry.
The jenkins job to release a new dev version of the web-console also cleans up older dev versions, by calling the `clean_up_packages` script in this repository.
This will remove dev versions that were published more than 30 days ago, by using the GitHub REST API.

## Url state handling

The state of a page may be saved to the url query parameters by using the `useUrlState` and related hooks. This usually includes the expansion state, filters, sorting and paging parameters, but other kinds of component state may also be saved to the url if deemed useful. The two main goals of saving the state to the url are:

1. Shareability: a full link with all parameters can be bookmarked or sent to others
2. Context: when drilling down - navigating to pages that are under the same 'main' page with regards to breadcrumbs - the state of the parent pages, that has been saved to the url, is kept. This makes the navigation clearer - when going back the user can see exactly where they started, and continue from there.
   When going back to a parent page, the state of the child page is not kept. The url state is fully reset when navigating to another page via the sidebar.

Under the hood, these hooks are built on the `useLocation` and `useNavigate` hooks from [react-router](https://reactrouter.com/) (a state change replaces the url, so it adds no history entry), and use [qs](https://www.npmjs.com/package/qs) (`SearchHelper`) for the serialization and deserialization of the url parameters.

Note that the values saved to the url are not checked against the contents of the state store (except for the environment id, which uses a different mechanism). This means that the url can contain items that are outdated (for example: row x is extended, the row is removed in the backend and thus not present after the next auto-update. The id of the row may still be saved to the url). These items are disregarded but not removed explicitly (until they are removed by the navigation).

Currently the url is not shortened, the parameters are written to the url as they are present in the components, this can be optimized if the length of the url becomes a problem.

### QS parser

**25-10-2022**
Currently, the [_qs_ ](https://www.npmjs.com/package/qs) library is being used to parse the query into a stateObject. The library allows you to pass in an arrayLimit in the parsing method. When the limit is reached, the query string will be transformed into an object instead of an array. The current limitation is set to `200`. This limit is only applied to a list of queries of the same level.

Example:

`http://example.com?fruits=Banana&fruits=Apple`

Will be parsed as :

`{ fruits: [ 'Banana', 'Apples' ] }`

If the arrayLimit is set to `2`, on the third fruit, the parser will change the fruits Array into a fruits Object. This behaviour is built-in the third party we are using, and cannot be overriden.

`http://example.com?fruits=Banana&fruits=Apple&fruits=Oranges`

Will be parsed as :

`{ fruits: { 1:'Banana', 2:'Apples', 3:'Oranges' } }`

When this occurs, the app is getting an Object instead of an Array at the place it calls `fruits` and will throw an error.

Concretely this means that when a user clicks 201 logs open on the same page, that limit will be reached and result in an error that's being caught by the ErrorBoundary component.

**Decission**
The limit is set to 200, and before the app would even throw, the user would have to click 201 elements of same the state-type (so in the case of the example above, 201 fruits.) The limitation is only applied on lists of the same level. Nested elements aren't affected and each level will have it's own limit of 200 length.

The effort of changing and catching the unwanted Objects and changing them to Arrays is too big for the few occasions this issue might arise. The limit could be set to a higher number, but this isn't something we should do lightly. Very long urls can cause issues such as DOS. 200 is already a very big number.

If the problem is being noticed and the app crashes for this specific reason, we can investigate how to prevent it while preserving performance and security.

**Related tickets**

- [#3869](https://github.com/inmanta/web-console/issues/3869) Browser crashes when url keeps growing
- [#2680](https://github.com/inmanta/web-console/issues/2680) Expanding many items in a resource logs page makes the page crash

## Storybook

**27-10-2022**
As of this date, we decided to remove storybook and all related dependencies. The main reasons are as follow:

- We don't have any benefit in displaying the list of components that we are using. We are not building a library of components, but an application using third party components. This results in unnecessary maintenance.
- We tested to see for 1-2 months if it has any usecases, asside from maintaining it, we didn't use it either.
- A lot of dependencies are being imported for no major interesting reasons.

## Custom events

Custom DOM events have hyphen-separated names, e.g.:

```ts
document.dispatchEvent(new CustomEvent("status-up"));
```
