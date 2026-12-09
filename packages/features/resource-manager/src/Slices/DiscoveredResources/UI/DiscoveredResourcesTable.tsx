import React, { useMemo } from "react";
import { OnSort, Table, TableVariant, Th, Thead, Tr } from "@patternfly/react-table";
import { Sort, words } from "@inmanta/web-console-core";
import { SortKey } from "@inmanta/web-console-core/Domain/DiscoveredResourceFilter";
import { DiscoveredResource } from "@inmanta/web-console-core/Queries/Slices/DiscoveredResources";
import { createDiscoveredResourcesTablePresenter } from "./DiscoveredResourcesTablePresenter";
import { DiscoveredResourcesTableRow } from "./DiscoveredResourcesTableRow";

interface Props {
  resources: DiscoveredResource[];
  sort: Sort.Type<SortKey>;
  setSort: (sort: Sort.Type<SortKey>) => void;
}

/**
 * The DiscoveredResourcesTable component.
 *
 * This component is responsible of displaying the discovered resources.
 *
 * @Props {Props} - The props of the component
 *  @prop {DiscoveredResource[]} resources - The discovered resources
 *  @prop {Sort.Type<SortKey>} sort - The sort of the table
 *  @prop {Function} setSort - The function to set the sort of the table
 *
 * @returns {React.FC} DiscoveredResourcesTable component
 */
export const DiscoveredResourcesTable: React.FC<Props> = ({
  resources,
  sort,
  setSort,
  ...props
}) => {
  const tablePresenter = useMemo(() => createDiscoveredResourcesTablePresenter(), []);
  const onSort: OnSort = (_event, index, order) => {
    setSort({
      name: tablePresenter.getColumnNameForIndex(index) as SortKey,
      order,
    });
  };

  const heads = tablePresenter.getColumnHeads().map(({ apiName, displayName }, columnIndex) => {
    const sortParams = tablePresenter.getSortableColumnNames().includes(apiName)
      ? {
          sort: {
            sortBy: {
              index: tablePresenter.getIndexForColumnName(sort.name),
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
          {heads}
          <Th modifier="fitContent" screenReaderText={words("common.emptyColumnHeader")} />
        </Tr>
      </Thead>
      {resources.map((row) => (
        <DiscoveredResourcesTableRow row={row} key={row.discovered_resource_id} />
      ))}
    </Table>
  );
};
