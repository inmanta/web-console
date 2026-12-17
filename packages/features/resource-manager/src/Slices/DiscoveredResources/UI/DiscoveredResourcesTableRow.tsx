import React from "react";
import { ButtonVariant } from "@patternfly/react-core";
import { Tbody, Tr, Td } from "@patternfly/react-table";
import { words } from "@inmanta/web-console-core";
import { DiscoveredResource } from "@inmanta/web-console-core/Queries/Slices/DiscoveredResources";
import { RouteLink } from "@inmanta/web-console-ui/Components/Link";
import { ActionsDropdown } from "./Components";

interface Props {
  row: DiscoveredResource;
}

/**
 * A row of the discovered resources table, with a link to the resource's details and its actions.
 *
 * @props {Props} props - The props of the component.
 *  @prop {DiscoveredResource} row - The discovered resource.
 *
 * @returns {React.FC<Props>} The table row.
 */
export const DiscoveredResourcesTableRow: React.FC<Props> = ({ row }) => {
  const agent = row.agent;
  const value = row.resource_id_value;
  const type = row.resource_type;

  return (
    <Tbody>
      <Tr aria-label="DiscoveredResourceRow">
        <Td dataLabel={words("type")} data-testid={words("type")} modifier="truncate">
          {type}
        </Td>
        <Td dataLabel={words("agent")} data-testid={words("agent")} modifier="truncate">
          {agent}
        </Td>
        <Td dataLabel={words("value")} data-testid={words("value")} modifier="truncate">
          {value}
        </Td>
        <Td
          dataLabel={words("discovered.column.discovery_resource")}
          data-testid={words("discovered.column.discovery_resource")}
          width={20}
          isActionCell
        >
          <RouteLink
            kind="DiscoveredResourceDetails"
            params={{ resourceId: row.discovered_resource_id }}
            buttonVariant={ButtonVariant.link}
            fitContent
          >
            {words("showDetails")}
          </RouteLink>
          <ActionsDropdown
            managedResourceId={row.managed_resource_uri ? row.discovered_resource_id : null}
            discoveryResourceId={row.discovery_resource_id}
          />
        </Td>
      </Tr>
    </Tbody>
  );
};
