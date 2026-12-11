import React, { useContext, useEffect, useMemo, useRef, useState } from "react";
import {
  Dropdown,
  DropdownList,
  Flex,
  Icon,
  MenuToggle,
  MenuToggleAction,
  MenuToggleElement,
} from "@patternfly/react-core";
import { CrosshairsIcon, CubeIcon, EyeIcon } from "@patternfly/react-icons";
import { DryRun, words } from "@inmanta/web-console-core";
import { DependencyContext } from "@inmanta/web-console-core/Dependency";
import { useAppAlert } from "@inmanta/web-console-core/Dependency/AppAlertContext";
import { DesiredStateVersionStatus } from "@inmanta/web-console-core/Domain/DesiredStateVersion";
import { StartedDryRun } from "@inmanta/web-console-core/Domain/DryRun";
import { useGetDesiredStateVersion } from "@inmanta/web-console-core/Queries/Slices/DesiredState";
import { useTriggerDryRun } from "@inmanta/web-console-core/Queries/Slices/DryRun";
import { useDryRunFiltered } from "@inmanta/web-console-core/Queries/Slices/Resource";
import { ActionDisabledTooltip } from "@inmanta/web-console-ui/Components/ActionDisabledTooltip";
import { ActionMenuItem } from "@inmanta/web-console-ui/Components/ActionMenuItem";
import { useOpenDryRunReport } from "@inmanta/web-console-ui/Components/OpenDryRunReport";
import { createReportScopeParts } from "../ReportScope/helpers";
import { createReportScopeDryRunPlan } from "./helpers";

interface Props {
  version: string;
  report: DryRun | null;
  selectedReportId: string;
  selectReport: (id: string) => void;
}

/**
 * The Dry run split button of the Compliance Check page. The main action and "Full model" start a
 * dry run on the whole model version. "This report's scope" starts one with the selected report's
 * filter on its model version, and is disabled, with the reason in a tooltip, when there is no
 * report, when the report covers the full model, until the model version's status is known, and
 * when the filter can't target that version. The whole button is disabled while the environment is
 * halted and while a dry run is starting. A started dry run's report gets selected, or opened on
 * the Compliance Check page of its model version when the server ran it on another one, unless
 * another report was picked while it was starting. A dry run still starting when the page is left
 * opens nothing.
 *
 * @props {Props} props - The component props
 * @prop {string} version - The model version of the page, which all its reports are on
 * @prop {DryRun | null} report - The selected report, null when there is none
 * @prop {string} selectedReportId - The id of the report the URL selects, empty for the newest
 * @prop {(id: string) => void} selectReport - Selects a report of the page's model version
 *
 * @returns {React.FC<Props>} The Dry run split button
 */
export const TriggerDryRunAction: React.FC<Props> = ({
  version,
  report,
  selectedReportId,
  selectReport,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const { environmentHandler } = useContext(DependencyContext);
  const isHalted = environmentHandler.useIsHalted();
  const { notifyError } = useAppAlert();
  const modelVersion = Number(version);
  const { data: desiredStateVersion } = useGetDesiredStateVersion(modelVersion);
  const openDryRunReport = useOpenDryRunReport();
  const notifyDryRunFailed = (error: Error) =>
    notifyError({
      title: words("desiredState.complianceCheck.action.dryRun.failed"),
      message: error.message,
    });
  const selectedReportIdRef = useRef(selectedReportId);

  useEffect(() => {
    selectedReportIdRef.current = selectedReportId;
  }, [selectedReportId]);

  // Created on click, so it holds the page and the selection of then; the ref holds the current
  // selection. The router changes the url as soon as the page is left, but keeps the page mounted
  // while it renders the next one, so the url tells whether the user is still here.
  const createShowDryRun = () => {
    const { pathname } = window.location;

    return (dryRun: StartedDryRun) => {
      if (
        window.location.pathname !== pathname ||
        selectedReportIdRef.current !== selectedReportId
      ) {
        return;
      }

      if (dryRun.modelVersion === modelVersion) {
        selectReport(dryRun.id);
      } else {
        openDryRunReport(dryRun);
      }
    };
  };

  const fullModelDryRun = useTriggerDryRun({ onError: notifyDryRunFailed });
  const reportScopeDryRun = useDryRunFiltered({ onError: notifyDryRunFailed });

  const resourceFilter = report?.resource_filter;
  const isReportFiltered = useMemo(
    () => (report ? createReportScopeParts(report).isFiltered : false),
    [report]
  );
  const modelVersionStatus = desiredStateVersion?.status;
  const reportScopeDryRunPlan =
    resourceFilter && modelVersionStatus !== undefined
      ? createReportScopeDryRunPlan(
          resourceFilter,
          modelVersion,
          modelVersionStatus === DesiredStateVersionStatus.active
        )
      : undefined;

  const getReportScopeDisabledReason = (): string | undefined => {
    if (!report) {
      return words("desiredState.complianceCheck.action.dryRun.reportScope.blockedBy.noReport");
    }
    if (!isReportFiltered) {
      return words("desiredState.complianceCheck.action.dryRun.reportScope.blockedBy.fullModel");
    }
    if (reportScopeDryRunPlan === undefined) {
      return words(
        "desiredState.complianceCheck.action.dryRun.reportScope.blockedBy.unknownStatus"
      );
    }
    if (reportScopeDryRunPlan.kind === "blocked") {
      return words(
        `resources.resourceActions.confirm.version.blockedBy.${reportScopeDryRunPlan.blockedBy}`
      );
    }

    return undefined;
  };
  const reportScopeDisabledReason = getReportScopeDisabledReason();

  const isDisabled = isHalted || fullModelDryRun.isPending || reportScopeDryRun.isPending;

  const startFullModelDryRun = () => {
    setIsOpen(false);
    const showDryRun = createShowDryRun();

    // onSuccess goes to mutate, not the hook, so React Query skips it once the page is unmounted.
    fullModelDryRun.mutate(version, { onSuccess: (id) => showDryRun({ id, modelVersion }) });
  };

  const startReportScopeDryRun = () => {
    setIsOpen(false);

    if (reportScopeDryRunPlan?.kind !== "ready") {
      return;
    }

    // The report's context goes along as is, so the new report shows the same instance labels.
    reportScopeDryRun.mutate(
      { filter: reportScopeDryRunPlan.filter, context: report?.context },
      { onSuccess: createShowDryRun() }
    );
  };

  const toggle = (ref: React.Ref<MenuToggleElement>) => (
    <MenuToggle
      ref={ref}
      variant="secondary"
      isExpanded={isOpen}
      isDisabled={isDisabled}
      onClick={() => setIsOpen(!isOpen)}
      aria-label={words("desiredState.complianceCheck.action.dryRun.toggle")}
      splitButtonItems={[
        <MenuToggleAction key="full-model" isDisabled={isDisabled} onClick={startFullModelDryRun}>
          <Flex
            component="span"
            gap={{ default: "gapSm" }}
            alignItems={{ default: "alignItemsCenter" }}
            flexWrap={{ default: "nowrap" }}
          >
            <Icon isInline size="sm">
              <EyeIcon />
            </Icon>
            {words("desiredState.complianceCheck.action.dryRun")}
          </Flex>
        </MenuToggleAction>,
      ]}
    />
  );

  const dropdown = (
    <Dropdown
      isOpen={isOpen}
      onOpenChange={(open: boolean) => setIsOpen(open)}
      toggle={toggle}
      popperProps={{ position: "right" }}
    >
      <DropdownList>
        <ActionMenuItem
          IconComponent={CubeIcon}
          label={words("desiredState.complianceCheck.scope.fullModel")}
          hint={
            desiredStateVersion
              ? words("desiredState.complianceCheck.action.dryRun.fullModel.hint")(
                  Number(desiredStateVersion.total)
                )
              : undefined
          }
          onClick={startFullModelDryRun}
        />
        <ActionMenuItem
          IconComponent={CrosshairsIcon}
          label={words("desiredState.complianceCheck.action.dryRun.reportScope")}
          hint={
            report
              ? words("desiredState.complianceCheck.action.dryRun.reportScope.hint")(
                  Number(report.total)
                )
              : undefined
          }
          tooltip={reportScopeDisabledReason}
          isDisabled={Boolean(reportScopeDisabledReason)}
          onClick={startReportScopeDryRun}
        />
      </DropdownList>
    </Dropdown>
  );

  return isHalted ? (
    <ActionDisabledTooltip
      testingId="TriggerDryRun"
      tooltipContent={words("environment.halt.tooltip")}
      isDisabled
    >
      {dropdown}
    </ActionDisabledTooltip>
  ) : (
    dropdown
  );
};
