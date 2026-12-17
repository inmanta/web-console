import React, { memo } from "react";
import { Tbody, Tr, Td } from "@patternfly/react-table";
import { Resource, words } from "@inmanta/web-console-core";
import { ResourceLink } from "@inmanta/web-console-ui/Components/ResourceLink";
import { ResourceStateIcons } from "@inmanta/web-console-ui/Components/ResourceStateIcons";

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
          <ResourceStateIcons status={row.status} requiresLength={row.requiresLength} />
        </Td>
        <Td isActionCell width={10}>
          <ResourceLink resourceId={row.id} linkText={words("showDetails")} />
        </Td>
      </Tr>
    </Tbody>
  );
});
