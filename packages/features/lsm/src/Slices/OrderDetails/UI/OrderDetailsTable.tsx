import React, { useMemo, useRef } from "react";
import { Table, TableVariant, Tbody, Th, Thead, Tr } from "@patternfly/react-table";
import { words } from "@inmanta/web-console-core";
import { useExpansion } from "@inmanta/web-console-core/Common";
import { ServiceOrderItem } from "@inmanta/web-console-core/Domain/serviceOrderModel";
import { OrderDetailsRow } from "./OrderDetailsRow";
import { createOrderDetailsTableColumns } from "./orderDetailsTableColumns";

interface Props {
  orderItems: ServiceOrderItem[];
}

/**
 * The table of the items of a service order, each expandable to its details.
 */
export const OrderDetailsTable: React.FC<Props> = ({ orderItems, ...props }) => {
  const tableColumns = useMemo(() => createOrderDetailsTableColumns(), []);
  const [isExpanded, onExpansion, expand] = useExpansion();
  const rowRefs = useRef<Record<string, HTMLTableRowElement | null>>({});

  // Scrolls in the same tick as expand(): the row itself stays mounted, so its ref is already set.
  const scrollInstanceOrderDetailsRowIntoView = (
    instanceId: string,
    { focus }: { focus: boolean }
  ) => {
    const rowElement = rowRefs.current[instanceId];

    if (rowElement) {
      rowElement.scrollIntoView({ behavior: "smooth", block: "center" });

      if (focus) {
        rowElement.focus();
      }
    }
  };

  const expandInstanceOrderDetailsRow = (instanceId: string) => {
    expand(instanceId);
    scrollInstanceOrderDetailsRowIntoView(instanceId, { focus: true });
  };

  const toggleInstanceOrderDetailsRow = (instanceId: string) => () => {
    const wasExpanded = isExpanded(instanceId);

    onExpansion(instanceId)();

    if (!wasExpanded) {
      scrollInstanceOrderDetailsRowIntoView(instanceId, { focus: false });
    }
  };

  const heads = tableColumns.getColumnHeads().map(({ apiName, displayName }) => {
    return <Th key={apiName}>{displayName}</Th>;
  });

  return (
    <Table {...props} variant={TableVariant.compact}>
      <Thead>
        <Tr>
          <Th
            style={{ width: "15px" }}
            aria-hidden
            screenReaderText={words("common.emptyColumnHeader")}
          />
          {heads}
        </Tr>
      </Thead>
      <Tbody>
        {orderItems.map((row, rowIndex) => (
          <OrderDetailsRow
            row={row}
            orderItems={orderItems}
            rowIndex={rowIndex}
            key={row.instance_id}
            isExpanded={isExpanded(row.instance_id)}
            onToggle={toggleInstanceOrderDetailsRow(row.instance_id)}
            numberOfColumns={tableColumns.getNumberOfColumns()}
            rowRef={(element) => {
              rowRefs.current[row.instance_id] = element;
            }}
            expandInstanceOrderDetailsRow={expandInstanceOrderDetailsRow}
          />
        ))}
      </Tbody>
    </Table>
  );
};
