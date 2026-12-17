import React from "react";
import {
  FeatureModule,
  FileFetcher,
  FlatEnvironment,
  FormFieldData,
  ModelVersionSource,
  ResourceActionRunner,
  RouteFactory,
} from "@inmanta/web-console-core";
import { AuthContextInterface, defaultAuthContext } from "@inmanta/web-console-core/Auth";
import { FileFetcherImpl } from "@inmanta/web-console-core/Dependency/FileFetcher";
import { FormFieldDataImpl } from "@inmanta/web-console-core/Dependency/FormFieldData";
import { ModelVersionSourceImpl } from "@inmanta/web-console-core/Dependency/ModelVersionSource";
import { ResourceActionRunnerImpl } from "@inmanta/web-console-core/Dependency/ResourceActionRunner";
import { EnvironmentPreview } from "@inmanta/web-console-core/Queries/Slices/Environment";
import { EnvironmentDetails } from "@inmanta/web-console-test-utils/Data";
import {
  MockEnvironmentHandler,
  MockOrchestratorProvider,
  MockFileManager,
} from "@inmanta/web-console-test-utils/Mock";
import { AppProviders } from "@inmanta/web-console-ui/Components/AppProviders";

export interface MockedDependencyProviderProps {
  env?: FlatEnvironment;
  authHelper?: AuthContextInterface;
  isCompiling?: boolean;
  allEnvironments?: EnvironmentPreview[];

  /**
   * The features of the app. Defaults to none: pass the features whose pages the test links to,
   * and `stubRoute` for pages of other features.
   */
  features?: FeatureModule[];

  /**
   * The registered routes. Defaults to the routes of `features`.
   */
  routes?: RouteFactory[];

  /**
   * The data access of the `ui` components. Defaults to the app's, which calls the server, so a
   * test mocks the requests (msw) or passes its own.
   */
  fileFetcher?: FileFetcher;
  formFieldData?: FormFieldData;
  modelVersionSource?: ModelVersionSource;
  resourceActionRunner?: ResourceActionRunner;
}

/**
 * Provides the dependencies, alerts and modal of the app, like the shell's `Injector`, with test
 * implementations: the environment is `env`, and the orchestrator and file manager are mocks.
 *
 * @returns {React.FC<React.PropsWithChildren<MockedDependencyProviderProps>>}
 */
export const MockedDependencyProvider: React.FC<
  React.PropsWithChildren<MockedDependencyProviderProps>
> = ({
  env = EnvironmentDetails.env,
  authHelper = defaultAuthContext,
  isCompiling = false,
  allEnvironments = [],
  features = [],
  routes,
  fileFetcher = FileFetcherImpl,
  formFieldData = FormFieldDataImpl,
  modelVersionSource = ModelVersionSourceImpl,
  resourceActionRunner = ResourceActionRunnerImpl,
  children,
}) => (
  <AppProviders
    baseUrl=""
    basePathname=""
    features={features}
    routes={routes}
    orchestratorProvider={new MockOrchestratorProvider()}
    fileManager={new MockFileManager()}
    authHelper={authHelper}
    createEnvironmentHandler={() => MockEnvironmentHandler(env, isCompiling, allEnvironments)}
    fileFetcher={fileFetcher}
    formFieldData={formFieldData}
    modelVersionSource={modelVersionSource}
    resourceActionRunner={resourceActionRunner}
  >
    {children}
  </AppProviders>
);
