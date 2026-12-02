import React, { useContext } from "react";
import { Link } from "react-router";
import { Button } from "@patternfly/react-core";
import { Tbody, Tr, Td } from "@patternfly/react-table";
import { words } from "@inmanta/web-console-core";
import { DependencyContext } from "@inmanta/web-console-core/Dependency";
import { DiscoveredResource } from "@inmanta/web-console-core/Queries/Slices/DiscoveredResources";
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
  const { routeManager } = useContext(DependencyContext);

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
          <Link
            to={{
              pathname: routeManager.getUrl("DiscoveredResourceDetails", {
                resourceId: row.discovered_resource_id,
              }),
              search: location.search,
            }}
          >
            <Button variant="link">{words("showDetails")}</Button>
          </Link>
          <ActionsDropdown
            managedResourceId={row.managed_resource_id}
            discoveryResourceId={row.discovery_resource_id}
          />
        </Td>
      </Tr>
    </Tbody>
  );
};
