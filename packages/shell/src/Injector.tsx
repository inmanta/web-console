import React, { useContext } from "react";
import { useLocation } from "react-router";
import { FeatureModule } from "@inmanta/web-console-core";
import { AuthContext } from "@inmanta/web-console-core/Auth";
import { OrchestratorProvider, PrimaryFileManager } from "@inmanta/web-console-core/Common";
import { EnvironmentHandlerImpl } from "@inmanta/web-console-core/Dependency/EnvironmentHandler";
import { FileFetcherImpl } from "@inmanta/web-console-core/Dependency/FileFetcher";
import { FormFieldDataImpl } from "@inmanta/web-console-core/Dependency/FormFieldData";
import { ModelVersionSourceImpl } from "@inmanta/web-console-core/Dependency/ModelVersionSource";
import { ResourceActionRunnerImpl } from "@inmanta/web-console-core/Dependency/ResourceActionRunner";
import { PrimaryBaseUrlManager } from "@inmanta/web-console-core/Routing";
import { AppProviders } from "@inmanta/web-console-ui/Components/AppProviders";

interface Props {
  features: FeatureModule[];
}

/**
 * Provides the app's dependencies, alerts and modal through `AppProviders`, with the
 * implementations that call the orchestrator.
 *
 * @props {Props} props - The properties passed to the component.
 * @prop {FeatureModule[]} features - The features the app ships. The route table is built from their routes.
 * @prop {React.ReactNode} children - The children to be rendered within the Injector.
 * @returns {React.FC<React.PropsWithChildren<Props>>} The `AppProviders`, wrapping the children.
 */
export const Injector: React.FC<React.PropsWithChildren<Props>> = ({ features, children }) => {
  const authHelper = useContext(AuthContext);
  const baseUrlManager = new PrimaryBaseUrlManager(
    globalThis.location.origin,
    globalThis.location.pathname
  );

  return (
    <AppProviders
      baseUrl={baseUrlManager.getBaseUrl()}
      basePathname={baseUrlManager.getBasePathname()}
      features={features}
      orchestratorProvider={OrchestratorProvider(COMMITHASH)}
      fileManager={new PrimaryFileManager()}
      authHelper={authHelper}
      createEnvironmentHandler={(routeManager) => EnvironmentHandlerImpl(useLocation, routeManager)}
      fileFetcher={FileFetcherImpl}
      formFieldData={FormFieldDataImpl}
      modelVersionSource={ModelVersionSourceImpl}
      resourceActionRunner={ResourceActionRunnerImpl}
    >
      {children}
    </AppProviders>
  );
};
