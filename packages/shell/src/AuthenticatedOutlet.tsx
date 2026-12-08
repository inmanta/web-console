import React, { useContext, useEffect } from "react";
import { Outlet, useLocation } from "react-router";
import { DependencyContext } from "@inmanta/web-console-core/Dependency";
import { Initializer } from "@inmanta/web-console-shell/Components/Initializer";

/**
 * The parent of every route except the login page. It starts the login flow when the user has no
 * token, renders the matched route inside the `Initializer`, and scrolls the page content back to
 * the top when the path changes.
 */
export const AuthenticatedOutlet: React.FC = () => {
  const { authHelper } = useContext(DependencyContext);
  const { pathname } = useLocation();

  useEffect(() => {
    //instead of navigating to login page, we trigger login flow which can vary based on the auth provider
    if (!authHelper.getToken()) {
      authHelper.login();
    }
  }, [authHelper]);

  useEffect(() => {
    // Page content lives in PatternFly's scrollable <main id="primary-app-container">,
    // which doesn't reset on its own when navigating between routes.
    const container = document.getElementById("primary-app-container");

    if (container) {
      container.scrollTop = 0;
    }
  }, [pathname]);

  return (
    <Initializer>
      <Outlet />
    </Initializer>
  );
};
