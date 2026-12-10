import React from "react";
import { Content, Flex, FlexItem, Popover, Skeleton } from "@patternfly/react-core";
import { Diff, words } from "@inmanta/web-console-core";
import { statusGroupIcons } from "@inmanta/web-console-ui/Components/CompoundResourceStatus";
import { colorConfig } from "@inmanta/web-console-ui/Components/CompoundResourceStatus/config";
import { LegendBar } from "@inmanta/web-console-ui/Components/LegendBar";

const BAR_ITEM_HEIGHT = "20px";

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
  <Flex alignItems={{ default: "alignItemsCenter" }}>
    <FlexItem style={{ display: "inline-flex" }}>
      <Popover
        bodyContent={
          <Content component="p">{words("desiredState.complianceCheck.progress.title")}</Content>
        }
        triggerAction="hover"
        position="left"
      >
        {statusGroupIcons.compliance()}
      </Popover>
    </FlexItem>
    <FlexItem flex={{ default: "flex_1" }}>
      {diff ? (
        <LegendBar
          items={getItems(total, diff)}
          label={words("resources.empty.message")}
          aria-label={words("desiredState.complianceCheck.progress.title")}
        />
      ) : (
        <Skeleton
          height={BAR_ITEM_HEIGHT}
          screenreaderText={words("desiredState.complianceCheck.progress.loading")}
        />
      )}
    </FlexItem>
  </Flex>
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
  ]
    .filter(({ value }) => value > 0)
    .map((item) => ({ ...item, height: BAR_ITEM_HEIGHT }));
};
