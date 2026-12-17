import React, { createContext } from "react";
import {
  UrlManager,
  RouteManager,
  EnvironmentHandler,
  OrchestratorProvider,
  ArchiveHelper,
  FeatureModule,
  FileFetcher,
  FormFieldData,
  ModelVersionSource,
  ResourceActionRunner,
} from "@inmanta/web-console-core";
import {
  AuthContextInterface,
  defaultAuthContext,
} from "@inmanta/web-console-core/Auth/AuthContext";
import {
  DummyOrchestratorProvider,
  DummyUrlManager,
  DummyRouteManager,
  DummyEnvironmentHandler,
  DummyArchiveHelper,
  DummyFileFetcher,
  DummyFormFieldData,
  DummyModelVersionSource,
  DummyResourceActionRunner,
} from "./Dummy";

export interface Dependencies {
  urlManager: UrlManager;
  orchestratorProvider: OrchestratorProvider;
  routeManager: RouteManager;
  environmentHandler: EnvironmentHandler;
  archiveHelper: ArchiveHelper;
  authHelper: AuthContextInterface;

  /**
   * The data access of the `ui` components that load data, so they don't call the server themselves.
   */
  fileFetcher: FileFetcher;
  formFieldData: FormFieldData;
  modelVersionSource: ModelVersionSource;
  resourceActionRunner: ResourceActionRunner;

  /**
   * The features the app ships. The pages and the sidebar are built from these.
   */
  features: FeatureModule[];
}

export const DependencyContext = createContext<Dependencies>({
  urlManager: new DummyUrlManager(),
  orchestratorProvider: new DummyOrchestratorProvider(),
  routeManager: new DummyRouteManager(),
  environmentHandler: DummyEnvironmentHandler(),
  archiveHelper: new DummyArchiveHelper(),
  authHelper: defaultAuthContext,
  fileFetcher: DummyFileFetcher,
  formFieldData: DummyFormFieldData,
  modelVersionSource: DummyModelVersionSource,
  resourceActionRunner: DummyResourceActionRunner,
  features: [],
});

export const DependencyProvider: React.FC<{
  dependencies: Partial<Dependencies>;
  children?: React.ReactNode;
}> = ({
  dependencies: {
    urlManager,
    orchestratorProvider,
    routeManager,
    environmentHandler,
    archiveHelper,
    authHelper,
    fileFetcher,
    formFieldData,
    modelVersionSource,
    resourceActionRunner,
    features,
  },
  children,
}) => (
  <DependencyContext.Provider
    value={{
      urlManager: urlManager || new DummyUrlManager(),
      orchestratorProvider: orchestratorProvider || new DummyOrchestratorProvider(),
      routeManager: routeManager || new DummyRouteManager(),
      environmentHandler: environmentHandler || DummyEnvironmentHandler(),
      archiveHelper: archiveHelper || new DummyArchiveHelper(),
      authHelper: authHelper || defaultAuthContext,
      fileFetcher: fileFetcher || DummyFileFetcher,
      formFieldData: formFieldData || DummyFormFieldData,
      modelVersionSource: modelVersionSource || DummyModelVersionSource,
      resourceActionRunner: resourceActionRunner || DummyResourceActionRunner,
      features: features || [],
    }}
  >
    {children}
  </DependencyContext.Provider>
);
