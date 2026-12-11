import { useContext } from "react";
import { useLocation } from "react-router";
import { DependencyContext } from "@inmanta/web-console-core/Dependency";
import { StartedDryRun } from "@inmanta/web-console-core/Domain/DryRun";
import { useNavigateTo } from "@inmanta/web-console-core/Routing";
import { createReportSearch } from "@inmanta/web-console-core/Routing/reportSearch";

/**
 * Returns a function that opens a dry run's report on the Compliance Check page of its model
 * version. It does nothing when the app has no Compliance Check page.
 *
 * @example
 * const openDryRunReport = useOpenDryRunReport();
 * openDryRunReport({ id: "d1", modelVersion: 3 }); // opens the report "d1" of version 3
 */
export const useOpenDryRunReport = (): ((dryRun: StartedDryRun) => void) => {
  const { routeManager } = useContext(DependencyContext);
  const navigateTo = useNavigateTo();
  const { search } = useLocation();

  return ({ id, modelVersion }) => {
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
