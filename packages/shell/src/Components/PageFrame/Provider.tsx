import React, { useContext, useLayoutEffect } from "react";
import { Navigate, useLocation } from "react-router";
import { EnvironmentRole, words } from "@inmanta/web-console-core";
import { DependencyContext } from "@inmanta/web-console-core/Dependency";
import { useAppAlert } from "@inmanta/web-console-core/Dependency/AppAlertContext";
import { EnvironmentPreview } from "@inmanta/web-console-core/Queries/Slices/Environment";
import { PageFrame } from "./PageFrame";

interface Props {
  /**
   * Whether the page needs an environment. Left out, it is the role of the route that matches
   * the url, or "Required" when none does (the not-found page).
   */
  environmentRole?: EnvironmentRole;
}

export const Provider: React.FC<React.PropsWithChildren<Props>> = ({
  children,
  environmentRole,
}) => {
  const { environmentHandler, routeManager } = useContext(DependencyContext);
  const { pathname } = useLocation();
  const matchedRoute = routeManager.getRouteMatchFromUrl(pathname)?.route;
  const role = environmentRole ?? matchedRoute?.environmentRole ?? "Required";
  const environment = environmentHandler.useSelected();
  const allEnvironments = environmentHandler.useAll();
  const { notifyInfo } = useAppAlert();
  const environmentId = getEnvironmentId(role, environment);

  const redirectingToCreateEnv =
    environmentId === words("error.environment.missing") && allEnvironments.length === 0;

  // useLayoutEffect fires before any useEffect, including Navigate's, so the alert
  // is committed to AppAlertProvider's state before the navigation unmounts this component.
  useLayoutEffect(() => {
    if (redirectingToCreateEnv) {
      notifyInfo({
        title: words("pageFrame.noEnvironments.toast.title"),
        message: words("pageFrame.noEnvironments.toast.message"),
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (environmentId === words("error.environment.missing")) {
    if (allEnvironments.length > 0) {
      return (
        <Navigate
          to={`${routeManager.getUrl("Dashboard", undefined)}?env=${allEnvironments[0].id}`}
          replace
        />
      );
    }

    return <Navigate to={routeManager.getUrl("CreateEnvironment", undefined)} replace />;
  }

  return (
    <PageFrame environmentId={environmentId} isContentFilled={matchedRoute?.fillsPage}>
      {children}
    </PageFrame>
  );
};

const getEnvironmentId = (
  environmentRole: EnvironmentRole,
  environment: EnvironmentPreview | undefined
): string | undefined => {
  if (environmentRole === "Forbidden") {
    return undefined;
  }

  if (environmentRole === "Required") {
    if (environment) {
      return environment.id;
    }

    return words("error.environment.missing");
  }

  if (environment) {
    return environment.id;
  }

  return undefined;
};
