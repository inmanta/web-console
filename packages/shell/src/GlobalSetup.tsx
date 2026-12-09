import React, { lazy, Suspense, useContext, useEffect, useMemo } from "react";
import { Outlet } from "react-router";
import { DependencyContext } from "@inmanta/web-console-core/Dependency";
import { SearchSanitizer } from "@inmanta/web-console-core/Routing";
import {
  getThemePreference,
  setThemePreference,
} from "@inmanta/web-console-ui/Components/DarkmodeOption";
import { GlobalStyles } from "@inmanta/web-console-ui/Styles";
import { createPageManager } from "./createPageManager";

const ReactQueryDevtools = lazy(() =>
  import("@tanstack/react-query-devtools").then((mod) => ({
    default: mod.ReactQueryDevtools,
  }))
);

/**
 * What every route shares, the login page included: the theme, the global styles, the url search
 * sanitizer and, in development, the React Query devtools. It also preloads the pages. It renders
 * no layout: the matched route (see `createRootRoutes`) renders in its `Outlet`.
 */
export const GlobalSetup: React.FC = () => {
  const { routeManager, features } = useContext(DependencyContext);
  const themePreference = getThemePreference();

  setThemePreference(themePreference || "light");

  const pageManager = useMemo(
    () => createPageManager(routeManager.getRoutes(), features),
    [routeManager, features]
  );

  // Fetch the other pages in the background, so they open without a loading view.
  useEffect(() => pageManager.preloadPages(), [pageManager]);

  // This is done because the StyledComponents package is not fully compatible with React 18 typing definitions.
  // https://github.com/styled-components/styled-components/issues/3738
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const GlobalStyleProxy: any = GlobalStyles;

  return (
    <>
      {import.meta.env.DEV && (
        <Suspense fallback={null}>
          <ReactQueryDevtools initialIsOpen={false} />
        </Suspense>
      )}
      <GlobalStyleProxy />
      <SearchSanitizer.Provider>
        <Outlet />
      </SearchSanitizer.Provider>
    </>
  );
};
