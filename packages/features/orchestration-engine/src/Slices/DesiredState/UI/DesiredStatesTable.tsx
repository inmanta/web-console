import React, { useMemo } from "react";
import { Table, TableVariant, Th, Thead, Tr } from "@patternfly/react-table";
import { DesiredStateVersion } from "@inmanta/web-console-core/Domain/DesiredStateVersion";
import { createDesiredStatesTablePresenter } from "./DesiredStatesTablePresenter";
import { DesiredStatesTableRow } from "./DesiredStatesTableRow";

interface Props {
  versions: DesiredStateVersion[];
  "aria-label": string;
}

/**
 * The table of the desired state versions.
 *
 * @props {Props} props - The props of the component.
 *  @prop {DesiredStateVersion[]} versions - The versions.
 *
 * @returns {React.FC<Props>} The desired states table.
 */
export const DesiredStatesTable: React.FC<Props> = ({ versions, ...props }) => {
  const tablePresenter = useMemo(() => createDesiredStatesTablePresenter(), []);
  const heads = tablePresenter
    .getColumnHeadDisplayNames()
    .map((displayName) => <Th key={displayName}>{displayName}</Th>);

  return (
    <Table {...props} isStickyHeader variant={TableVariant.compact}>
      <Thead>
        <Tr>
          {heads}
          <Th screenReaderText="Actions" />
          <Th screenReaderText="Actions" />
        </Tr>
      </Thead>
      {versions.map((row) => (
        <DesiredStatesTableRow row={row} key={row.version.toString()} />
      ))}
    </Table>
  );
};
