import React, { memo, useCallback } from "react";
import { OnSort, Table, TableVariant, Th, Thead, Tr } from "@patternfly/react-table";
import { Resource, words } from "@inmanta/web-console-core";
import { MultiSort } from "@inmanta/web-console-core/Common";
import { StatusSortMenu } from "./Components";
import { ResourcesTablePresenter } from "./ResourcesTablePresenter";
import { ResourcesTableRow, ResourceRow } from "./ResourcesTableRow";

interface Props {
  tablePresenter: ResourcesTablePresenter;
  rows: ResourceRow[];
  sort: MultiSort<Resource.SortKey>;
  setSort: (sort: MultiSort<Resource.SortKey>) => void;
}

export const ResourcesTable: React.FC<Props> = memo(
  ({ tablePresenter, rows, sort, setSort, ...props }) => {
    const sortableColumns = tablePresenter.getSortableColumnNames();

    const onSort: OnSort = useCallback(
      (_event, index, order) => {
        const name = tablePresenter.getColumnNameForIndex(index) as Resource.SortKey;
        setSort([{ name, order }]);
      },
      [setSort, tablePresenter]
    );

    const activeRegularSort = sort.find((sortEntry) => !Resource.isStatusSortKey(sortEntry.name));

    const heads = tablePresenter.getColumnHeads().map(({ apiName, displayName }, columnIndex) => {
      if (apiName === "status") {
        return (
          <Th style={{ textAlign: "end", overflow: "visible" }} key={displayName}>
            <StatusSortMenu sort={sort} setSort={setSort} />
          </Th>
        );
      }

      const hasSort = sortableColumns.includes(apiName);
      const sortParams = hasSort
        ? {
            sort: {
              sortBy: {
                index: activeRegularSort
                  ? tablePresenter.getIndexForColumnName(activeRegularSort.name)
                  : undefined,
                direction: activeRegularSort?.order ?? "asc",
              },
              onSort,
              columnIndex,
            },
            "data-testid": `sort-${displayName}`,
          }
        : {};

      return (
        <Th key={displayName} {...sortParams} modifier="nowrap">
          {displayName}
        </Th>
      );
    });

    return (
      <Table {...props} isStickyHeader variant={TableVariant.compact}>
        <Thead>
          <Tr>
            {heads}
            <Th
              modifier="fitContent"
              screenReaderText={words("common.emptyColumnHeader")}
              aria-label="Details"
            />
          </Tr>
        </Thead>
        {rows.map((row) => (
          <ResourcesTableRow row={row} key={row.id} />
        ))}
      </Table>
    );
  }
);
