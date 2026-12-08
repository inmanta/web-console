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

/**
 * What `AppProviders` builds the dependencies from: the app's implementations and settings.
 */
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

  /**
   * The orchestrator's version, edition and the features it has enabled.
   */
  orchestratorProvider: OrchestratorProvider;

  /**
   * Downloads files, e.g. the support archive.
   */
  fileManager: FileManager;

  /**
   * The authentication: the current user, login and logout.
   */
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
 * @props {AppProvidersProps} props - The properties passed to the component.
 * @prop {string} baseUrl - The url the orchestrator API is served under.
 * @prop {string} basePathname - The path the console is served under.
 * @prop {FeatureModule[]} features - The features the app ships.
 * @prop {RouteFactory[]} [routes] - The registered routes. Defaults to the routes of `features`.
 * @prop {OrchestratorProvider} orchestratorProvider - The orchestrator's version, edition and enabled features.
 * @prop {FileManager} fileManager - Downloads files.
 * @prop {AuthContextInterface} authHelper - The authentication.
 * @prop {function} createEnvironmentHandler - Creates the environment handler from the route manager.
 * @prop {FileFetcher} fileFetcher - The data access of the `ui` components (with `formFieldData`,
 * `modelVersionSource` and `resourceActionRunner`).
 * @prop {React.ReactNode} children - The page the providers wrap.
 * @returns {React.FC<React.PropsWithChildren<AppProvidersProps>>} The providers, wrapping the children.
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
