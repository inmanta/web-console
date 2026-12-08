import React from "react";
import { OnSort, Table, TableVariant, Th, Thead, Tr } from "@patternfly/react-table";
import { Sort } from "@inmanta/web-console-core";
import { Fact } from "@inmanta/web-console-core/Domain/Fact";
import { SortKey } from "@inmanta/web-console-core/Domain/FactFilter";
import { useClassifiedRows } from "@inmanta/web-console-ui/Components/AttributeList";
import { FactsTablePresenter } from "./FactsTablePresenter";
import { FactsTableRow } from "./FactsTableRow";

interface Props {
  rows: Fact[];
  tablePresenter: FactsTablePresenter;
  sort: Sort.Type<SortKey>;
  setSort: (sort: Sort.Type<SortKey>) => void;
}

export const FactsTable: React.FC<Props> = ({ rows, tablePresenter, sort, setSort, ...props }) => {
  const onSort: OnSort = (_event, index, order) => {
    setSort({
      name: tablePresenter.getColumnNameForIndex(index) as SortKey,
      order,
    });
  };
  const activeSortIndex = tablePresenter.getIndexForColumnName(sort.name);
  const { classifiedRows, hasExpandableRows } = useClassifiedRows(rows);
  const numberOfColumns = tablePresenter.getNumberOfColumns() + (hasExpandableRows ? 1 : 0);
  const heads = tablePresenter.getColumnHeads().map(({ apiName, displayName }, columnIndex) => {
    const hasSort = tablePresenter.getSortableColumnNames().includes(apiName);
    const sortParams = hasSort
      ? {
          sort: {
            sortBy: {
              index: activeSortIndex,
              direction: sort.order,
            },
            onSort,
            columnIndex,
          },
        }
      : {};

    return (
      <Th key={displayName} {...sortParams} modifier="nowrap">
        {displayName}
      </Th>
    );
  });

  return (
    <Table {...props} variant={TableVariant.compact} isStickyHeader>
      <Thead>
        <Tr>
          {hasExpandableRows && <Th screenReaderText="Row expansion" />}
          {heads}
        </Tr>
      </Thead>
      {classifiedRows.map(({ row, attribute }, rowIndex) => (
        <FactsTableRow
          row={row}
          attribute={attribute}
          key={row.id}
          rowIndex={rowIndex}
          numberOfColumns={numberOfColumns}
          showExpandColumn={hasExpandableRows}
        />
      ))}
    </Table>
  );
};
