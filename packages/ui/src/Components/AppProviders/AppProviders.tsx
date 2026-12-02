import React, { PropsWithChildren } from "react";
import {
  EnvironmentHandler,
  FeatureModule,
  FileFetcher,
  FileManager,
  FormFieldData,
  getFeatureRoutes,
  ModelVersionSource,
  OrchestratorProvider,
  ResourceActionRunner,
  RouteFactory,
  RouteManager,
} from "@inmanta/web-console-core";
import { AuthContextInterface } from "@inmanta/web-console-core/Auth";
import { PrimaryArchiveHelper } from "@inmanta/web-console-core/Common";
import { DependencyProvider } from "@inmanta/web-console-core/Dependency";
import { PrimaryRouteManager } from "@inmanta/web-console-core/Routing/PrimaryRouteManager";
import { AppAlertProvider } from "@inmanta/web-console-ui/Components/AppAlertProvider";
import { ModalProvider } from "@inmanta/web-console-ui/Components/ModalProvider";
import { UrlManagerImpl } from "@inmanta/web-console-ui/Utils/UrlManager";

export interface AppProvidersProps {
  /**
   * The url the orchestrator API is served under.
   */
  baseUrl: string;

  /**
   * The path the console is served under. Every route starts with it.
   */
  basePathname: string;

  /**
   * The features the app ships.
   */
  features: FeatureModule[];

  /**
   * The registered routes. Defaults to the routes of `features`.
   */
  routes?: RouteFactory[];

  orchestratorProvider: OrchestratorProvider;
  fileManager: FileManager;
  authHelper: AuthContextInterface;

  /**
   * Creates the environment handler, which resolves the environment from the url of a route.
   */
  createEnvironmentHandler: (routeManager: RouteManager) => EnvironmentHandler;

  /**
   * The data access of the `ui` components. `ui` can't import the implementations, so the shell
   * and the test helpers pass them.
   */
  fileFetcher: FileFetcher;
  formFieldData: FormFieldData;
  modelVersionSource: ModelVersionSource;
  resourceActionRunner: ResourceActionRunner;
}

/**
 * Provides the `DependencyContext`, and the alert and modal providers, around a page. The shell's
 * `Injector` renders it with the app's implementations, the test helpers' `MockedDependencyProvider`
 * with test ones, so both build the dependencies the same way.
 *
 * @props {AppProvidersProps} props - the implementations and settings the dependencies are built from
 * @returns the providers, wrapping the children
 */
export const AppProviders: React.FC<PropsWithChildren<AppProvidersProps>> = ({
  baseUrl,
  basePathname,
  features,
  routes = getFeatureRoutes(features),
  orchestratorProvider,
  fileManager,
  authHelper,
  createEnvironmentHandler,
  fileFetcher,
  formFieldData,
  modelVersionSource,
  resourceActionRunner,
  children,
}) => {
  const routeManager = PrimaryRouteManager(basePathname, routes);

  return (
    <DependencyProvider
      dependencies={{
        urlManager: new UrlManagerImpl(orchestratorProvider, baseUrl),
        orchestratorProvider,
        routeManager,
        environmentHandler: createEnvironmentHandler(routeManager),
        archiveHelper: new PrimaryArchiveHelper(fileManager),
        authHelper,
        fileFetcher,
        formFieldData,
        modelVersionSource,
        resourceActionRunner,
        features,
      }}
    >
      <AppAlertProvider>
        <ModalProvider>{children}</ModalProvider>
      </AppAlertProvider>
    </DependencyProvider>
  );
};
