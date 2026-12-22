import React from "react";
import { useNavigate } from "react-router";
import {
  Card,
  CardBody,
  CardHeader,
  CardTitle,
  Content,
  Divider,
  Flex,
  FlexItem,
  Label,
} from "@patternfly/react-core";
import { CubeIcon } from "@patternfly/react-icons";
import styled from "styled-components";
import { isObject, Resource, words } from "@inmanta/web-console-core";
import { useGetResources } from "@inmanta/web-console-core/Queries/Slices/Resource";
import { SearchHelper, useUrlIfRegistered } from "@inmanta/web-console-core/Routing";
import { IconBadge } from "@inmanta/web-console-feature-environment/Components/IconBadge";
import { MINIMAL_PAGE } from "../../EnvironmentHealthRow";
import { deriveResourcesHealth } from "../../ResourcesHealth";
import { HEALTH_TONE } from "../healthTone";
import { ResourceStatusBar } from "./ResourceStatusBar";

const searchHelper = new SearchHelper();

const STAT_TONE_COLOR = {
  brand: "var(--pf-t--global--text--color--brand--default)",
  success: "var(--pf-t--global--text--color--status--success--default)",
  danger: "var(--pf-t--global--text--color--status--danger--default)",
  warning: "var(--pf-t--global--text--color--status--warning--default)",
} as const;

/**
 * Builds a Resources-page URL filtered by one compound state, keeping the current query params
 * and the Resources page's default `!orphaned` status.
 */
const buildFilteredResourcesUrl = (
  resourcesUrl: string,
  status: Resource.CompoundStateKey
): string => {
  const [path, search = ""] = resourcesUrl.split("?");
  const parsedSearch = searchHelper.parse(search);
  const state = isObject(parsedSearch.state) ? parsedSearch.state : {};
  const resourcesState = isObject(state.Resources) ? state.Resources : {};

  const newSearch = searchHelper.stringify({
    ...parsedSearch,
    state: {
      ...state,
      Resources: { ...resourcesState, filter: { status: [status, "!orphaned"] } },
    },
  });

  return `${path}${newSearch}`;
};

/**
 * Resource Manager card: Compliance / Deploy result / Blocked stacked bars plus a 4-tile
 * deployment summary. Sourced from the same `useGetResources` call/params as the Environment
 * Health row's Resources column, so React Query dedupes the two into a single network request.
 * When the app has the Resources page, clicking a bar segment opens it, pre-filtered by that
 * status.
 */
export const ResourcesCard: React.FC = () => {
  const navigate = useNavigate();
  const resourcesUrl = useUrlIfRegistered("Resources", undefined);

  const { data } = useGetResources({ ...MINIMAL_PAGE, filter: {}, sort: [] }).useContinuous();
  const summary = data?.resourceSummary;
  const totalCount = summary?.totalCount ?? 0;
  const resourcesHealth = summary ? deriveResourcesHealth(summary) : undefined;

  const onSegmentClick = resourcesUrl
    ? (status: Resource.CompoundStateKey): void => {
        navigate(buildFilteredResourcesUrl(resourcesUrl, status));
      }
    : undefined;

  const statTiles: { label: string; value: number; tone: keyof typeof STAT_TONE_COLOR }[] = [
    {
      label: words("dashboard.resourceManager.deployingNow"),
      value: summary?.isDeploying.true ?? 0,
      tone: "brand",
    },
    {
      label: words("dashboard.resourceManager.deployedOk"),
      value: summary?.lastHandlerRun.successful ?? 0,
      tone: "success",
    },
    {
      label: words("dashboard.resourceManager.failed"),
      value: summary?.lastHandlerRun.failed ?? 0,
      tone: "danger",
    },
    {
      label: words("dashboard.resourceManager.nonCompliant"),
      value: summary?.compliance.non_compliant ?? 0,
      tone: "warning",
    },
  ];

  return (
    <Card isFullHeight>
      <CardHeader>
        <CardTitle>
          <Flex
            alignItems={{ default: "alignItemsCenter" }}
            spaceItems={{ default: "spaceItemsSm" }}
          >
            <FlexItem>
              <IconBadge
                data-testid="resource-manager-title-icon"
                $tone={HEALTH_TONE[resourcesHealth?.status ?? "healthy"]}
              >
                <CubeIcon />
              </IconBadge>
            </FlexItem>
            <Flex direction={{ default: "column" }} spaceItems={{ default: "spaceItemsNone" }}>
              <FlexItem>
                <Content component="h3">{words("dashboard.resourceManager.title")}</Content>
              </FlexItem>
              <FlexItem>
                <Content component="small">{words("dashboard.resourceManager.subtitle")}</Content>
              </FlexItem>
            </Flex>
          </Flex>
        </CardTitle>
      </CardHeader>
      <Divider />
      <CardBody>
        <Flex direction={{ default: "column" }} spaceItems={{ default: "spaceItemsMd" }}>
          <FlexItem>
            <ResourceStatusBar
              title={words("dashboard.resourceManager.compliance.title")}
              counts={summary?.compliance}
              totalCount={totalCount}
              onSegmentClick={onSegmentClick}
            />
          </FlexItem>
          <FlexItem>
            <ResourceStatusBar
              title={words("dashboard.resourceManager.deployResult.title")}
              counts={summary?.lastHandlerRun}
              totalCount={totalCount}
              onSegmentClick={onSegmentClick}
            />
          </FlexItem>
          <FlexItem>
            <ResourceStatusBar
              title={words("dashboard.resourceManager.blocked.title")}
              counts={summary?.blocked}
              totalCount={totalCount}
              onSegmentClick={onSegmentClick}
            />
          </FlexItem>
        </Flex>
      </CardBody>
      <Divider />
      <CardBody>
        <Flex direction={{ default: "column" }} spaceItems={{ default: "spaceItemsMd" }}>
          <Flex
            alignItems={{ default: "alignItemsCenter" }}
            spaceItems={{ default: "spaceItemsSm" }}
          >
            <FlexItem>
              <Content component="p" style={{ fontWeight: 700 }}>
                {words("dashboard.resourceManager.summary")}
              </Content>
            </FlexItem>
            <FlexItem>
              <Label isCompact>{words("dashboard.resourceManager.summaryCount")(totalCount)}</Label>
            </FlexItem>
          </Flex>
          <Flex
            spaceItems={{ default: "spaceItemsLg" }}
            alignItems={{ default: "alignItemsStretch" }}
          >
            {statTiles.map((tile) => (
              <FlexItem key={tile.label} flex={{ default: "flex_1" }}>
                <StatTile data-testid={`stat-tile-${tile.tone}`}>
                  <Content component="h2" style={{ color: STAT_TONE_COLOR[tile.tone], margin: 0 }}>
                    {tile.value.toLocaleString()}
                  </Content>
                  <Content component="small" style={{ margin: 0 }}>
                    {tile.label}
                  </Content>
                </StatTile>
              </FlexItem>
            ))}
          </Flex>
        </Flex>
      </CardBody>
    </Card>
  );
};

// Uses min-height, not aspect-ratio, so a narrowed tile grows taller instead of clipping its
// number and label.
const StatTile = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--pf-t--global--spacer--xs);
  height: 100%;
  min-height: 8rem;
  border: 1px solid var(--pf-t--global--border--color--default);
  border-radius: var(--pf-t--global--border--radius--small);
  padding: var(--pf-t--global--spacer--md);
  text-align: center;
`;
