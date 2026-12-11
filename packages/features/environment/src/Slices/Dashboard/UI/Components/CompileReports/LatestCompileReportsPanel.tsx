import React, { useContext } from "react";
import {
  ButtonVariant,
  Card,
  CardBody,
  CardHeader,
  CardTitle,
  Content,
  Divider,
  Flex,
  FlexItem,
} from "@patternfly/react-core";
import { CodeIcon } from "@patternfly/react-icons";
import { words } from "@inmanta/web-console-core";
import { DependencyContext } from "@inmanta/web-console-core/Dependency";
import { Link } from "@inmanta/web-console-ui/Components/Link";
import { deriveCompilesHealth } from "../../CompilesHealth";
import { useLatestCompileReports } from "../../useLatestCompileReports";
import { HEALTH_TONE, IconBadge } from "../IconBadge";
import { LatestCompileReportRow } from "./LatestCompileReportRow";

/**
 * Latest Compile Reports panel: title + "View all" link, and the most recent compile reports.
 */
export const LatestCompileReportsPanel: React.FC = () => {
  const { routeManager } = useContext(DependencyContext);
  // The compile reports page belongs to the orchestration engine, so "View all" needs it.
  const hasCompileReports = routeManager.has("CompileReports");

  const { data } = useLatestCompileReports();

  const reports = data?.data ?? [];
  const compilesHealth = deriveCompilesHealth(reports[0]);

  return (
    <Card>
      <CardHeader
        actions={
          hasCompileReports
            ? {
                // Default false applies a negative margin calibrated for a plain-text CardTitle;
                // ours is taller (icon + text), so that offset would misalign the action against it.
                hasNoOffset: true,
                actions: (
                  <Link
                    pathname={routeManager.getUrl("CompileReports", undefined)}
                    buttonVariant={ButtonVariant.link}
                    isInline
                    fitContent
                  >
                    {words("dashboard.compileReports.viewAll")}
                  </Link>
                ),
              }
            : undefined
        }
      >
        <CardTitle>
          <Flex
            alignItems={{ default: "alignItemsCenter" }}
            spaceItems={{ default: "spaceItemsSm" }}
          >
            <FlexItem>
              <IconBadge
                data-testid="compile-reports-title-icon"
                $tone={HEALTH_TONE[compilesHealth.status]}
              >
                <CodeIcon />
              </IconBadge>
            </FlexItem>
            <FlexItem>{words("dashboard.compileReports.title")}</FlexItem>
          </Flex>
        </CardTitle>
      </CardHeader>
      <Divider />
      <CardBody>
        <Flex direction={{ default: "column" }} spaceItems={{ default: "spaceItemsMd" }}>
          {reports.length === 0 ? (
            <FlexItem>
              <Content component="small">{words("dashboard.compileReports.empty")}</Content>
            </FlexItem>
          ) : (
            reports.map((report) => (
              <FlexItem key={report.id}>
                <LatestCompileReportRow report={report} />
              </FlexItem>
            ))
          )}
        </Flex>
      </CardBody>
    </Card>
  );
};
