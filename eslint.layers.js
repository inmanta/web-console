import { existsSync, readdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

/**
 * The layers of the composition architecture (#7451), mapped onto today's folders. Each layer
 * only imports from the layers below it:
 *
 * | Layer    | May import                        |
 * | -------- | --------------------------------- |
 * | core     | vendor libraries only             |
 * | ui       | core                              |
 * | shell    | core, ui                          |
 * | features | core, ui, their own files         |
 * | app      | everything (it composes the rest) |
 *
 * Every folder in `packages/features` belongs to exactly one feature. A new one has to be added
 * here, or linting fails.
 */

/**
 * The folder the paths below are relative to: the root of the repository.
 */
export const basePath = dirname(fileURLToPath(import.meta.url));

const inRoot = (path) => resolve(basePath, path);

const core = ["./packages/core"];

const ui = ["./packages/ui"];

const shell = ["./packages/shell"];

const app = ["./apps/oss", "./apps/web-console"];

/**
 * The package folder of each feature in `packages/features`.
 */
const features = {
  composer: {
    package: "composer",
  },
  environment: {
    package: "environment",
  },
  graphiql: {
    package: "graphiql",
  },
  lsm: {
    package: "lsm",
  },
  "orchestration-engine": {
    package: "orchestration-engine",
  },
  "resource-manager": {
    package: "resource-manager",
  },
  "user-management": {
    package: "user-management",
  },
};

const featurePaths = Object.fromEntries(
  Object.entries(features).map(([name, { package: packageFolder }]) => [
    name,
    [`./packages/features/${packageFolder}`],
  ])
);

const allFeatures = Object.values(featurePaths).flat();

const assertAllAssigned = (directory, assigned) => {
  const missing = readdirSync(inRoot(directory), { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && !assigned.includes(entry.name))
    .map((entry) => `${directory}/${entry.name}`);

  if (missing.length > 0) {
    throw new Error(`eslint.layers.js: assign ${missing.join(", ")} to a layer.`);
  }
};

assertAllAssigned(
  "./packages/features",
  Object.values(features).map(({ package: packageFolder }) => packageFolder)
);

for (const path of [...core, ...ui, ...shell, ...app, ...allFeatures]) {
  if (!existsSync(inRoot(path))) {
    throw new Error(`eslint.layers.js: ${path} does not exist.`);
  }
}

const testUtils = ["./packages/test-utils"];

/**
 * The implementations of the data access the `ui` components get from the DependencyContext. They
 * call the queries, so the code of `ui` doesn't import them.
 */
const dataAccessImplementations = [
  "./packages/core/src/Dependency/FileFetcher.ts",
  "./packages/core/src/Dependency/FormFieldData.ts",
  "./packages/core/src/Dependency/ModelVersionSource.ts",
  "./packages/core/src/Dependency/ResourceActionRunner.ts",
];

for (const path of dataAccessImplementations) {
  if (!existsSync(inRoot(path))) {
    throw new Error(`eslint.layers.js: ${path} does not exist.`);
  }
}

/**
 * The zones of `import/no-restricted-paths` that enforce the layers. Tests follow the layers of
 * the code they test, and may also import the test helpers.
 *
 * @param forTests - whether the zones are for tests and test helpers
 */
const layerZones = (forTests) => {
  const notShipped = forTests ? [] : testUtils;

  return [
    {
      target: core,
      from: [...ui, ...shell, ...allFeatures, ...app, ...notShipped],
      message: "The web-console core layer only imports vendor libraries and its own code.",
    },
    {
      target: ui,
      from: [...shell, ...allFeatures, ...app, ...notShipped],
      message:
        "Shared components only import the web-console core layer and other shared components.",
    },
    {
      target: ui,
      from: ["./packages/core/src/Queries"],
      message:
        "Shared components stay domain-agnostic: they get their data through the DependencyContext (fileFetcher, formFieldData, modelVersionSource, resourceActionRunner) or their props, never from a query. See Shared components in docs/design/folder-structure.md.",
    },
    // Tests may wrap the implementations, e.g. to see what a component asks for.
    ...(forTests
      ? []
      : [
          {
            target: ui,
            from: dataAccessImplementations,
            message:
              "Shared components get their data access from the DependencyContext; the shell provides the implementations.",
          },
        ]),
    {
      target: shell,
      from: [...allFeatures, ...app, ...notShipped],
      message:
        "The shell only imports the web-console core layer and shared components. It gets the features from the app.",
    },
    ...Object.entries(featurePaths).map(([name, paths]) => ({
      target: paths,
      from: [
        ...shell,
        ...allFeatures.filter((path) => !paths.includes(path)),
        ...app,
        ...notShipped,
      ],
      message: `The ${name} feature only imports the web-console core layer, shared components and its own code. Move code that features share into one of those.`,
    })),
  ];
};

/**
 * The zones for the code that ships. It never imports the fixtures and test setup that `Test/`
 * folders hold.
 */
export const importBoundaryZones = [
  ...layerZones(false),
  {
    target: ["./packages", "./apps"],
    from: ["./packages/**/Test/**", "./apps/**/Test/**"],
    message:
      "Code that ships doesn't import from a Test/ folder: those hold fixtures and test setup.",
  },
];

/**
 * The zones for tests and test helpers. The test helpers import no feature, not the shell and not
 * the app, so that each feature's tests only depend on that feature.
 */
export const testImportBoundaryZones = [
  ...layerZones(true),
  {
    target: testUtils,
    from: [...allFeatures, ...shell, ...app],
    message:
      "The test helpers only import the web-console core layer and shared components. A feature's tests build what they need from that feature.",
  },
];
