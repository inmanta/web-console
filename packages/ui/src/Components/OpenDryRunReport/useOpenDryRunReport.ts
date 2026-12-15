import { useContext } from "react";
import { useLocation } from "react-router";
import { DependencyContext } from "@inmanta/web-console-core/Dependency";
import { StartedDryRun } from "@inmanta/web-console-core/Domain/DryRun";
import { useNavigateTo } from "@inmanta/web-console-core/Routing";
import { createReportSearch } from "@inmanta/web-console-core/Routing/reportSearch";

/**
 * Selects a report on the Compliance Check page a dry run is started from, instead of opening it.
 */
interface SelectInPlace {
  modelVersion: number;
  selectReport: (id: string) => void;
}

/**
 * Returns a function to call when a dry run is started. It holds the page of then, and returns the
 * function that opens the dry run's report on the Compliance Check page of its model version. That
 * one does nothing once the user has left the page, or when the app has no Compliance Check page.
 * With selectInPlace, a report of that model version is selected in place instead.
 *
 * @param {SelectInPlace} [selectInPlace] - The model version of the Compliance Check page the dry
 *   run is started from, and the function that selects a report on it
 * @returns {() => (dryRun: StartedDryRun) => void} The function to call when a dry run is started
 *
 * @example
 * const createOpenDryRunReport = useOpenDryRunReport();
 * const openDryRunReport = createOpenDryRunReport(); // on click
 * openDryRunReport({ id: "d1", modelVersion: 3 }); // opens the report "d1" of version 3
 */
export const useOpenDryRunReport = (
  selectInPlace?: SelectInPlace
): (() => (dryRun: StartedDryRun) => void) => {
  const { routeManager } = useContext(DependencyContext);
  const navigateTo = useNavigateTo();
  const { search } = useLocation();

  // The router changes the url as soon as the page is left, but keeps the page mounted while it
  // renders the next one, so the url tells whether the user is still here.
  return () => {
    const { pathname } = window.location;

    return ({ id, modelVersion }) => {
      if (window.location.pathname !== pathname) {
        return;
      }

      if (selectInPlace?.modelVersion === modelVersion) {
        selectInPlace.selectReport(id);

        return;
      }

      if (!routeManager.has("ComplianceCheck")) {
        return;
      }

      navigateTo(
        "ComplianceCheck",
        { version: String(modelVersion) },
        createReportSearch(search, id)
      );
    };
  };
};
