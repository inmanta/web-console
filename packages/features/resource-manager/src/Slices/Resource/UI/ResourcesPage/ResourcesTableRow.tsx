import React, { memo, useRef } from "react";
import { Bullseye, Button, Flex, FlexItem, Popover } from "@patternfly/react-core";
import { Tbody, Tr, Td } from "@patternfly/react-table";
import { Resource, words } from "@inmanta/web-console-core";
import { BlinkingDot } from "@inmanta/web-console-ui/Components/BlinkingDot";
import { statusGroupIcons } from "@inmanta/web-console-ui/Components/CompoundResourceStatus";
import { ResourceLink } from "@inmanta/web-console-ui/Components/ResourceLink";
import { ResourceStateInfo } from "./ResourceStateInfo";

export interface ResourceRow {
  id: string;
  type: string;
  agent: string;
  value: string;
  requiresLength: number;
  status: Resource.ResourceState;
}

/**
 * A row of the resources table, with the resource's state and a link to its details.
 *
 * @props {object} props - The props of the component.
 *  @prop {ResourceRow} row - The resource.
 *
 * @returns {React.FC} The table row.
 */
export const ResourcesTableRow: React.FC<{
  row: ResourceRow;
}> = memo(({ row }) => {
  const buttonWrapperRef = useRef<HTMLDivElement>(null);

  return (
    <Tbody>
      <Tr aria-label="Resource Table Row" isStriped={row.status.isOrphan}>
        <Td dataLabel={words("type")} modifier="breakWord">
          {row.type}
        </Td>
        <Td dataLabel={words("agent")} modifier="breakWord">
          {row.agent}
        </Td>
        <Td dataLabel={words("value")} modifier="breakWord">
          {row.value}
        </Td>
        <Td dataLabel={words("status")}>
          <Flex
            gap={{ default: "gapNone" }}
            flexWrap={{ default: "nowrap" }}
            alignItems={{ default: "alignItemsCenter" }}
            justifyContent={{ default: "justifyContentFlexEnd" }}
            style={{ height: "100%" }}
          >
            <Bullseye style={{ width: "20px" }}>
              {row.status.isDeploying && <BlinkingDot $size={10} />}
            </Bullseye>

            <Button
              ref={buttonWrapperRef}
              variant="plain"
              aria-label={words("resources.button.statusDetails")}
            >
              <Flex
                gap={{ default: "gapMd" }}
                flexWrap={{ default: "nowrap" }}
                alignItems={{ default: "alignItemsCenter" }}
              >
                <FlexItem style={{ display: "inline-flex" }}>
                  {statusGroupIcons["blocked"]({
                    state: row.status.blocked,
                    variant: row.status.isOrphan ? "default" : "state",
                  })}
                </FlexItem>
                <FlexItem style={{ display: "inline-flex" }}>
                  {statusGroupIcons["compliance"]({
                    state: row.status.compliance,
                    variant: row.status.isOrphan ? "default" : "state",
                  })}
                </FlexItem>
                <FlexItem style={{ display: "inline-flex" }}>
                  {statusGroupIcons["lastHandlerRun"]({
                    state: row.status.lastHandlerRun,
                    variant: row.status.isOrphan ? "default" : "state",
                  })}
                </FlexItem>
              </Flex>
              <Popover
                triggerRef={buttonWrapperRef}
                triggerAction="click"
                aria-label="Clickable popover"
                position="left"
                headerContent={words("resources.popover.title")}
                bodyContent={<ResourceStateInfo row={row} />}
                distance={row.status.isDeploying ? 30 : 20}
              />
            </Button>
          </Flex>
        </Td>
        <Td isActionCell width={10}>
          <ResourceLink resourceId={row.id} linkText={words("showDetails")} />
        </Td>
      </Tr>
    </Tbody>
  );
});
