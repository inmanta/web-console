import React, { useMemo } from "react";
import { OnSort, Table, TableVariant, Th, Thead, Tr } from "@patternfly/react-table";
import { Sort, Parameter } from "@inmanta/web-console-core";
import { SortKey } from "@inmanta/web-console-core/Domain/ParameterFilter";
import { useClassifiedRows } from "@inmanta/web-console-ui/Components/AttributeList";
import { ParametersTableRow } from "./ParametersTableRow";
import { createParametersTableColumns } from "./parametersTableColumns";

interface Props {
  parameters: Parameter[];
  sort: Sort.Type<SortKey>;
  setSort: (sort: Sort.Type<SortKey>) => void;
}

export const ParametersTable: React.FC<Props> = ({ parameters, sort, setSort, ...props }) => {
  const tableColumns = useMemo(() => createParametersTableColumns(), []);
  const onSort: OnSort = (event, index, order) => {
    setSort({
      name: tableColumns.getColumnNameForIndex(index) as SortKey,
      order,
    });
  };

  const { classifiedRows, hasExpandableRows } = useClassifiedRows(parameters);
  const numberOfColumns = tableColumns.getColumnHeads().length + (hasExpandableRows ? 1 : 0);

  const heads = tableColumns.getColumnHeads().map(({ apiName, displayName }, columnIndex) => {
    const sortParams = tableColumns.getSortableColumnNames().includes(apiName)
      ? {
          sort: {
            sortBy: {
              index: tableColumns.getIndexForColumnName(sort.name),
              direction: sort.order,
            },
            onSort,
            columnIndex,
          },
        }
      : {};

    return (
      <Th key={displayName} {...sortParams} width={20}>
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
        <ParametersTableRow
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
