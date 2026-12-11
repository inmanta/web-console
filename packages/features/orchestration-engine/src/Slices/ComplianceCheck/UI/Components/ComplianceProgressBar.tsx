import React from "react";
import { Diff, words } from "@inmanta/web-console-core";
import { colorConfig } from "@inmanta/web-console-ui/Components/CompoundResourceStatus/config";
import { StatusGroupBar } from "@inmanta/web-console-ui/Components/StatusGroupBar";

interface Props {
  total: number;
  diff: Diff.Resource[] | undefined;
}

/**
 * The compliance progress of a dry run in one bar over all its resources, after the compliance
 * icon, in the colors of the Resources page's compliance bar: the unmodified ones are compliant,
 * the added, modified and deleted ones are not, and the rest are pending: not run yet, or run
 * without a known result (agent down, undefined, skipped for undefined). Each segment shows its
 * count, and its name on hover. A placeholder shows while the resources load.
 *
 * @props {Props} props - The props of the component
 *  @prop {number} total - The number of resources the dry run covers
 *  @prop {Diff.Resource[] | undefined} diff - The resources the dry run has checked so far,
 *    undefined while they load
 *
 * @returns {React.FC<Props>} The compliance progress bar
 */
export const ComplianceProgressBar: React.FC<Props> = ({ total, diff }) => (
  <StatusGroupBar
    icon="compliance"
    title={words("desiredState.complianceCheck.progress.title")}
    items={diff && getItems(total, diff)}
    loadingText={words("desiredState.complianceCheck.progress.loading")}
    emptyLabel={words("resources.empty.message")}
    aria-label={words("desiredState.complianceCheck.progress.title")}
  />
);

/**
 * Gets the segments of the bar that have resources: compliant, not compliant and pending.
 */
const getItems = (total: number, diff: Diff.Resource[]) => {
  const compliantCount = diff.filter(({ status }) => status === "unmodified").length;
  const nonCompliantCount = diff.filter(({ status }) =>
    Diff.changedStatuses.includes(status)
  ).length;

  return [
    {
      id: "compliant",
      label: words("desiredState.complianceCheck.progress.compliant"),
      value: compliantCount,
      backgroundColor: colorConfig.compliant,
    },
    {
      id: "nonCompliant",
      label: words("desiredState.complianceCheck.progress.nonCompliant"),
      value: nonCompliantCount,
      backgroundColor: colorConfig.non_compliant,
    },
    {
      id: "pending",
      label: words("desiredState.complianceCheck.progress.pending"),
      value: Math.max(total - compliantCount - nonCompliantCount, 0),
      backgroundColor: colorConfig.has_update,
    },
  ].filter(({ value }) => value > 0);
};
