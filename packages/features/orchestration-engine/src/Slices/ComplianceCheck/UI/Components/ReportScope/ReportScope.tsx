import React, { useId, useMemo, useState } from "react";
import {
  Alert,
  Card,
  CardBody,
  CardExpandableContent,
  CardHeader,
  CardTitle,
  Flex,
} from "@patternfly/react-core";
import { Diff, DryRun, words } from "@inmanta/web-console-core";
import { useGetDesiredStateVersion } from "@inmanta/web-console-core/Queries/Slices/DesiredState";
import { DesiredStateStatusLabel } from "@inmanta/web-console-ui/Components/DesiredStateStatusLabel";
import { ComplianceProgressBar } from "../ComplianceProgressBar";
import { AppliedFilter } from "./AppliedFilter";
import { countDiff, createReportScopeParts, isKnownInactive } from "./helpers";

interface Props {
  report: DryRun;
  diff: Diff.Resource[] | undefined;
  hasDiffFailed: boolean;
}

/**
 * One count on the scope line, keyed by what it counts.
 */
interface ScopeCount {
  id: "resources" | "agents" | "changed";
  count: number;
  text: string;
}

/**
 * Shows what a dry run report covered, between the report picker and its diff. The scope line
 * shows the model version with its lifecycle status, and counts the resources (out of all
 * resources in the model version, for a dry run on a filter), agents and changes, so an empty diff
 * never reads as the whole model being compliant. Below it, a bar shows how many resources are
 * compliant, not compliant or not run yet. A version that isn't active gets a warning. For a
 * dry run started on a resource filter, the card expands to show that filter. It starts closed.
 *
 * @props {Props} props - The props of the component
 *  @prop {DryRun} report - The selected dry run report
 *  @prop {Diff.Resource[] | undefined} diff - The resources of the report, undefined while they
 *    load; the agent and change counts show once they are there
 *  @prop {boolean} hasDiffFailed - Whether loading the resources failed, which leaves the
 *    compliance progress out
 *
 * @returns {React.FC<Props>} The scope card
 */
export const ReportScope: React.FC<Props> = ({ report, diff, hasDiffFailed }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const titleId = useId();
  const modelVersion = Number(report.model);
  const { data: desiredStateVersion } = useGetDesiredStateVersion(modelVersion);
  const modelVersionStatus = desiredStateVersion?.status;
  const { rows, statusValues } = useMemo(() => createReportScopeParts(report), [report]);
  const diffCounts = useMemo(() => diff && countDiff(diff), [diff]);
  const resourceFilter = report.resource_filter;
  const modelVersionText = words("modelVersion")(modelVersion);
  const isInactive = isKnownInactive(modelVersionStatus);

  const resourceCount = Number(report.total);
  const counts: ScopeCount[] = [
    {
      id: "resources",
      count: resourceCount,
      text:
        resourceFilter && desiredStateVersion
          ? words("desiredState.complianceCheck.scope.resourcesOfTotal")(
              Number(desiredStateVersion.total)
            )
          : words("desiredState.complianceCheck.scope.resources")(resourceCount),
    },
  ];

  if (diffCounts) {
    counts.push(
      {
        id: "agents",
        count: diffCounts.agentCount,
        text: words("desiredState.complianceCheck.scope.agents")(diffCounts.agentCount),
      },
      {
        id: "changed",
        count: diffCounts.changedCount,
        text: words("desiredState.complianceCheck.scope.changed"),
      }
    );
  }

  return (
    <Card
      component="section"
      isCompact
      variant="secondary"
      isExpanded={isExpanded}
      aria-label={words("desiredState.complianceCheck.scope.title")}
    >
      <CardHeader
        onExpand={resourceFilter ? () => setIsExpanded(!isExpanded) : undefined}
        toggleButtonProps={{ "aria-labelledby": titleId, "aria-expanded": isExpanded }}
      >
        <Flex alignItems={{ default: "alignItemsCenter" }} gap={{ default: "gapSm" }}>
          <CardTitle id={titleId}>{words("desiredState.complianceCheck.scope.title")}</CardTitle>
          {/* Compact, so the row is one text line high and the expand toggle centers on it. */}
          {desiredStateVersion && (
            <DesiredStateStatusLabel status={desiredStateVersion.status} isCompact>
              {modelVersionText}
            </DesiredStateStatusLabel>
          )}
          {counts.map(({ id, count, text }, index) => (
            <React.Fragment key={id}>
              {index > 0 && <span aria-hidden>·</span>}
              <span>
                <strong>{count}</strong> {text}
              </span>
            </React.Fragment>
          ))}
        </Flex>
      </CardHeader>
      {!hasDiffFailed && (
        <CardBody>
          <ComplianceProgressBar total={resourceCount} diff={diff} />
        </CardBody>
      )}
      {isInactive && (
        <CardBody>
          <Alert
            isInline
            isPlain
            variant="warning"
            title={words("desiredState.complianceCheck.scope.notActive")}
          >
            {words("desiredState.complianceCheck.scope.notActive.description")(modelVersionText)}
          </Alert>
        </CardBody>
      )}
      {resourceFilter && (
        <CardExpandableContent>
          <CardBody>
            <AppliedFilter
              rows={rows}
              statusValues={statusValues}
              resourceFilter={resourceFilter}
              modelVersion={modelVersion}
              modelVersionStatus={modelVersionStatus}
            />
          </CardBody>
        </CardExpandableContent>
      )}
    </Card>
  );
};
