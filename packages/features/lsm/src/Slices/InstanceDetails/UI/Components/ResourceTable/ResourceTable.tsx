import React from "react";
import { Table, Tbody, Td, Th, Thead, Tr } from "@patternfly/react-table";
import { Resource, words } from "@inmanta/web-console-core";
import { ResourceLink } from "@inmanta/web-console-ui/Components/ResourceLink";
import { ResourceStateIcons } from "@inmanta/web-console-ui/Components/ResourceStateIcons";

interface Props {
  resources: Resource.Resource[];
  "aria-label"?: string;
  id?: string;
}

/**
 * The resources of a service instance, each with a link to its details and its state, shown the
 * same way as on the Resources page.
 *
 * @props {Props} props - The props of the component.
 *  @prop {Resource.Resource[]} resources - The resources to show.
 *  @prop {string} [aria-label] - The aria-label of the table.
 *  @prop {string} [id] - Suffix of the header's id.
 *
 * @returns {React.FC<Props>} The resource table.
 */
export const ResourceTable: React.FC<Props> = ({ resources, id, ...props }) => (
  <Table aria-label={props["aria-label"]} variant="compact">
    <Thead id={id ? `resource-table-header-${id}` : undefined}>
      <Tr>
        <Th>{words("resource")}</Th>
        <Th>{words("status")}</Th>
      </Tr>
    </Thead>
    <Tbody>
      {resources.map((resource) => (
        <Tr key={resource.resourceId} isStriped={resource.state.isOrphan}>
          <Td dataLabel={words("resource")}>
            <ResourceLink resourceId={resource.resourceId} />
          </Td>
          <Td dataLabel={words("status")}>
            <ResourceStateIcons status={resource.state} requiresLength={resource.requiresLength} />
          </Td>
        </Tr>
      ))}
    </Tbody>
  </Table>
);
