import React from "react";
import { Skeleton } from "@patternfly/react-core";
import { Diff, words } from "@inmanta/web-console-core";
import { colorConfig } from "@inmanta/web-console-ui/Components/CompoundResourceStatus/config";
import { LegendBar } from "@inmanta/web-console-ui/Components/LegendBar";

const BAR_ITEM_HEIGHT = "20px";

interface Props {
  total: number;
  diff: Diff.Resource[] | undefined;
}

/**
 * The compliance progress of a dry run in one bar over all its resources: the unmodified ones are
 * compliant, the other checked ones are not, and the ones the dry run hasn't reached yet show a
 * loading shimmer. Each segment shows its count, and its name on hover. A placeholder shows while the
 * resources load.
 *
 * @props {Props} props - The props of the component
 *  @prop {number} total - The number of resources the dry run covers
 *  @prop {Diff.Resource[] | undefined} diff - The resources the dry run has checked so far,
 *    undefined while they load
 *
 * @returns {React.FC<Props>} The compliance progress bar
 */
export const ComplianceProgressBar: React.FC<Props> = ({ total, diff }) => {
  if (!diff) {
    return (
      <Skeleton
        height={BAR_ITEM_HEIGHT}
        screenreaderText={words("desiredState.complianceCheck.progress.loading")}
      />
    );
  }

  const compliantCount = diff.filter(({ status }) => status === "unmodified").length;
  const items = [
    {
      id: "compliant",
      label: words("desiredState.complianceCheck.progress.compliant"),
      value: compliantCount,
      backgroundColor: colorConfig.compliant,
    },
    {
      id: "nonCompliant",
      label: words("desiredState.complianceCheck.progress.nonCompliant"),
      value: diff.length - compliantCount,
      backgroundColor: colorConfig.non_compliant,
    },
    {
      id: "notRun",
      label: words("desiredState.complianceCheck.progress.notRun"),
      value: Math.max(total - diff.length, 0),
      backgroundColor: "var(--pf-t--global--background--color--primary--default)",
      isLoading: true,
    },
  ]
    .filter(({ value }) => value > 0)
    .map((item) => ({ ...item, height: BAR_ITEM_HEIGHT }));

  return (
    <LegendBar
      items={items}
      label={words("resources.empty.message")}
      aria-label={words("desiredState.complianceCheck.progress.title")}
    />
  );
};
