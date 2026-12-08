import React from "react";
import { Table, TableVariant, Th, Thead, Tr } from "@patternfly/react-table";
import { DesiredStateVersion } from "@inmanta/web-console-core/Domain/DesiredStateVersion";
import { DesiredStatesTablePresenter } from "./DesiredStatesTablePresenter";
import { DesiredStatesTableRow } from "./DesiredStatesTableRow";

interface Props {
  tablePresenter: DesiredStatesTablePresenter;
  rows: DesiredStateVersion[];
  "aria-label": string;
}

/**
 * The table of the desired state versions.
 *
 * @props {Props} props - The props of the component.
 *  @prop {DesiredStatesTablePresenter} tablePresenter - The presenter that provides the columns.
 *  @prop {DesiredStateVersion[]} rows - The versions.
 *
 * @returns {React.FC<Props>} The desired states table.
 */
export const DesiredStatesTable: React.FC<Props> = ({ tablePresenter, rows, ...props }) => {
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
      {rows.map((row) => (
        <DesiredStatesTableRow row={row} key={row.version.toString()} />
      ))}
    </Table>
  );
};
