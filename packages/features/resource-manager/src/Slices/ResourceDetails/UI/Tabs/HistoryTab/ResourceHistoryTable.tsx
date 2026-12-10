import React, { useMemo } from "react";
import { OnSort, Table, TableVariant, Th, Thead, Tr } from "@patternfly/react-table";
import { Sort, words } from "@inmanta/web-console-core";
import { useUrlStateWithExpansion } from "@inmanta/web-console-core/Common";
import { ResourceHistory } from "@inmanta/web-console-core/Domain/ResourceHistory";
import { ResourceHistoryTableRow } from "./ResourceHistoryTableRow";
import { createResourceHistoryTablePresenter } from "./TablePresenter";

interface Props {
  sort: Sort.Type;
  setSort: (sort: Sort.Type) => void;
  history: ResourceHistory[];
  "aria-label"?: string;
}

export const ResourceHistoryTable: React.FC<Props> = ({ sort, setSort, history, ...props }) => {
  const tablePresenter = useMemo(() => createResourceHistoryTablePresenter(), []);
  const [isExpanded, onExpansion] = useUrlStateWithExpansion({
    route: "ResourceDetails",
    key: "history-expansion",
  });
  const onSort: OnSort = (event, index, order) => {
    setSort({ ...sort, order });
  };
  // The resource history table is only sortable by one column
  const heads = tablePresenter.getColumnHeadDisplayNames().map((column, columnIndex) => {
    const sortParams =
      columnIndex == 0
        ? {
            sort: {
              sortBy: {
                index: 0,
                direction: sort.order,
              },
              onSort,
              columnIndex,
            },
          }
        : {};

    return (
      <Th key={column} {...sortParams}>
        {column}
      </Th>
    );
  });

  return (
    <Table {...props} variant={TableVariant.compact}>
      <Thead>
        <Tr>
          <Th aria-hidden screenReaderText={words("common.emptyColumnHeader")} />
          {heads}
        </Tr>
      </Thead>
      {tablePresenter.createRows(history).map((row, idx) => (
        <ResourceHistoryTableRow
          row={row}
          key={row.id}
          index={idx}
          isExpanded={isExpanded(row.id)}
          onToggle={onExpansion(row.id)}
          numberOfColumns={tablePresenter.getNumberOfColumns()}
        />
      ))}
    </Table>
  );
};
