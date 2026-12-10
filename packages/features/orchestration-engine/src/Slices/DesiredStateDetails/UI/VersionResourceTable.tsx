import React, { useMemo } from "react";
import { OnSort, Table, TableVariant, Th, Thead, Tr } from "@patternfly/react-table";
import { Resource, Sort, words } from "@inmanta/web-console-core";
import { createVersionResourceTablePresenter } from "./VersionResourceTablePresenter";
import { VersionResourceTableRow } from "./VersionResourceTableRow";

interface Props {
  version: string;
  resources: Resource.FromVersionResource[];
  sort: Sort.Type<Resource.SortKeyFromVersion>;
  setSort: (sort: Sort.Type<Resource.SortKeyFromVersion>) => void;
}

export const VersionResourceTable: React.FC<Props> = ({
  version,
  resources,
  sort,
  setSort,
  ...props
}) => {
  const tablePresenter = useMemo(() => createVersionResourceTablePresenter(), []);
  const onSort: OnSort = (_event, index, order) => {
    setSort({
      name: tablePresenter.getColumnNameForIndex(index) as Resource.SortKeyFromVersion,
      order,
    });
  };
  const activeSortIndex = tablePresenter.getIndexForColumnName(sort.name);
  const smallHeaders = ["requires"];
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
    const widthModifier = smallHeaders.includes(apiName) ? "fitContent" : "nowrap";

    return (
      <Th key={displayName} {...sortParams} modifier={widthModifier}>
        {displayName}
      </Th>
    );
  });

  return (
    <Table {...props} variant={TableVariant.compact} isStickyHeader>
      <Thead>
        <Tr>
          {heads}
          <Th modifier="fitContent" screenReaderText={words("common.emptyColumnHeader")} />
        </Tr>
      </Thead>
      {tablePresenter.createRows(resources).map((row) => (
        <VersionResourceTableRow row={row} key={row.id} version={version} />
      ))}
    </Table>
  );
};
