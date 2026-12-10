import React, { useMemo } from "react";
import { OnSort, Table, TableVariant, Th, Thead, Tr } from "@patternfly/react-table";
import { Sort } from "@inmanta/web-console-core";
import { Fact } from "@inmanta/web-console-core/Domain/Fact";
import { SortKey } from "@inmanta/web-console-core/Domain/FactFilter";
import { useClassifiedRows } from "@inmanta/web-console-ui/Components/AttributeList";
import { FactsTableRow } from "./FactsTableRow";
import { createFactsTableColumns } from "./factsTableColumns";

interface Props {
  facts: Fact[];
  sort: Sort.Type<SortKey>;
  setSort: (sort: Sort.Type<SortKey>) => void;
}

export const FactsTable: React.FC<Props> = ({ facts, sort, setSort, ...props }) => {
  const tableColumns = useMemo(() => createFactsTableColumns(), []);
  const onSort: OnSort = (_event, index, order) => {
    setSort({
      name: tableColumns.getColumnNameForIndex(index) as SortKey,
      order,
    });
  };
  const activeSortIndex = tableColumns.getIndexForColumnName(sort.name);
  const { classifiedRows, hasExpandableRows } = useClassifiedRows(facts);
  const numberOfColumns = tableColumns.getNumberOfColumns() + (hasExpandableRows ? 1 : 0);
  const heads = tableColumns.getColumnHeads().map(({ apiName, displayName }, columnIndex) => {
    const hasSort = tableColumns.getSortableColumnNames().includes(apiName);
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
