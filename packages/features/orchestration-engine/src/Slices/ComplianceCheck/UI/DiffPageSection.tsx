import React, { useEffect } from "react";
import { Stack, StackItem } from "@patternfly/react-core";
import { DryRun, words } from "@inmanta/web-console-core";
import {
  LOADING_INDICATOR_TIMING,
  useIsLoadingIndicatorShown,
} from "@inmanta/web-console-core/Common";
import { useGetDryRunReport } from "@inmanta/web-console-core/Queries/Slices/DryRun";
import * as DiffWizard from "@inmanta/web-console-feature-orchestration-engine/Components/DiffWizard";
import { EmptyView } from "@inmanta/web-console-ui/Components/EmptyView";
import { ErrorView } from "@inmanta/web-console-ui/Components/ErrorView";
import { ComplianceProgressBar, CompliantView, ReportScope } from "./Components";

/** Keeps the diff usable below a tall expanded scope; the section scrolls down to it. */
const DIFF_MIN_HEIGHT_BELOW_SCOPE = "50vh";

interface Props {
  report: DryRun | null;
  version: string;
}

/**
 * DiffPageSection component displays the compliance check diff results
 * Shows loading placeholders when data is being fetched, error view on failure,
 * and the diff wizard with filtered resources when data is available
 * @props {Props} props - The component props
 * @prop {DryRun | null} report - The dry run report data
 * @prop {string} version - The version of the dry run
 *
 * @returns {React.FC<Props>} The DiffPageSection component
 */
export const DiffPageSection: React.FC<Props> = ({ report, ...props }) =>
  report ? <DiffView report={report} {...props} /> : null;

/**
 * DiffView component displays the compliance check diff results
 * Shows the scope of the report on top, its compliance progress, and below them
 * an error view on failure, and the diff wizard with filtered resources when data is available.
 * It scrolls on its own. While the selected report loads, the previous report stays, its scope
 * included; a load that takes a while shows loading placeholders instead.
 * @props {Props} props - The component props
 * @prop {DryRun} report - The dry run report
 * @prop {string} version - The version of the dry run
 *
 * @returns {React.FC<Props>} The DiffView component
 */
const DiffView: React.FC<Omit<Props, "report"> & { report: DryRun }> = ({ report, version }) => {
  const todo = Number(report.todo);
  const { data, isError, isLoading, isPlaceholderData, error, refetch } =
    useGetDryRunReport().useOneTime(version, report.id);
  const isReportLoading = isLoading || isPlaceholderData;
  const isSkeletonShown = useIsLoadingIndicatorShown(isReportLoading, LOADING_INDICATOR_TIMING);
  const shownReport = isSkeletonShown ? undefined : data;
  // The previous report, kept while the selected one loads, shows its own scope and progress.
  const shownDryRun = shownReport && isPlaceholderData ? shownReport.summary : report;

  useEffect(() => {
    // keep the refetching until there are still resources to check
    if (todo <= 0 && isReportLoading) {
      return;
    }
    refetch();
  }, [todo, isReportLoading, refetch]);

  const renderDiff = () => {
    if (isError) {
      return (
        <ErrorView message={error.message} retry={refetch} ariaLabel="DiffPageSection-Error" />
      );
    }

    if (isSkeletonShown) {
      return (
        <DiffWizard.FilteredResourceListWithDiffPane
          resources={undefined}
          route="ComplianceCheck"
          fromLabel={words("currentState")}
          toLabel={words("modelVersion")(version)}
        />
      );
    }

    if (shownReport === undefined) {
      return null;
    }

    if (shownReport.diff.length <= 0) {
      return <EmptyView message={words("desiredState.compare.empty")} />;
    }

    return (
      <DiffWizard.FilteredResourceListWithDiffPane
        resources={shownReport.diff}
        route="ComplianceCheck"
        fromLabel={words("currentState")}
        toLabel={words("modelVersion")(version)}
        onlyUnmodifiedView={
          // The summary of the diff itself, so a diff from before the last results never reads as done.
          Number(shownReport.summary.todo) <= 0 ? <CompliantView /> : undefined
        }
      />
    );
  };

  return (
    <DiffWizard.ScrollingPageSection>
      <Stack hasGutter>
        {/* The scope comes from the report itself, so it stays in place while the diff loads. */}
        <StackItem>
          <ReportScope report={shownDryRun} diff={shownReport?.diff} />
        </StackItem>
        {!isError && (
          <StackItem>
            <ComplianceProgressBar total={Number(shownDryRun.total)} diff={shownReport?.diff} />
          </StackItem>
        )}
        <StackItem isFilled style={{ minHeight: DIFF_MIN_HEIGHT_BELOW_SCOPE }}>
          {renderDiff()}
        </StackItem>
      </Stack>
    </DiffWizard.ScrollingPageSection>
  );
};
