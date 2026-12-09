import React, { useMemo } from "react";
import { OnSort, Table, TableVariant, Th, Thead, Tr } from "@patternfly/react-table";
import { Sort, words } from "@inmanta/web-console-core";
import { ServiceOrder, SortKey } from "@inmanta/web-console-core/Domain/ServiceOrderModel";
import { createOrdersTablePresenter } from "./OrdersTablePresenter";
import { OrdersTableRow } from "./OrdersTableRow";

interface Props {
  orders: ServiceOrder[];
  sort: Sort.Type<SortKey>;
  setSort: (sort: Sort.Type<SortKey>) => void;
}

/**
 * OrdersTable Component
 *
 * The table displays the result from the order-endpoint
 * It provides Sorting on the sortable columns of its presenter.
 *
 * @param orders ServiceOrder[]
 * @param sort Sort.Type<SortKey>
 * @param setSort function
 * @returns ReactNode
 */
export const OrdersTable: React.FC<Props> = ({ orders, sort, setSort, ...props }) => {
  const tablePresenter = useMemo(() => createOrdersTablePresenter(), []);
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
      <Th key={displayName} {...sortParams}>
        {displayName}
      </Th>
    );
  });

  return (
    <Table {...props} variant={TableVariant.compact} isStickyHeader>
      <Thead>
        <Tr>
          {heads}
          <Th screenReaderText={words("common.emptyColumnHeader")} />
        </Tr>
      </Thead>
      {orders.map((row) => (
        <OrdersTableRow row={row} key={row.id} />
      ))}
    </Table>
  );
};
