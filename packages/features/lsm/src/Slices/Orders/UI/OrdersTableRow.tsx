import React, { useContext } from "react";
import { Link } from "react-router";
import { Button } from "@patternfly/react-core";
import { Tbody, Tr, Td } from "@patternfly/react-table";
import { words } from "@inmanta/web-console-core";
import { DependencyContext } from "@inmanta/web-console-core/Dependency";
import { ServiceOrder } from "@inmanta/web-console-core/Domain/ServiceOrderModel";
import { OrderProgressBar } from "@inmanta/web-console-feature-lsm/Components/OrderProgressBar";
import { OrderStatusLabel } from "@inmanta/web-console-feature-lsm/Components/OrderStatusLabel";
import { DateWithTooltip } from "@inmanta/web-console-ui/Components/DateWithTooltip";

interface Props {
  row: ServiceOrder;
}

/**
 * OrdersTableRow Component
 *
 * Displays the high-level information of the order.
 * A link forwards to the OrderDetailsPage
 *
 * @param row ServiceOrder
 * @returns ReactNode
 */
export const OrdersTableRow: React.FC<Props> = ({ row }) => {
  const { routeManager } = useContext(DependencyContext);

  return (
    <Tbody>
      <Tr aria-label="ServiceOrderRow">
        <Td width={15} dataLabel={words("orders.column.created_at")}>
          <DateWithTooltip timestamp={row.created_at} />
        </Td>
        <Td width={15} dataLabel={words("orders.column.completed_at")}>
          {row.completed_at ? <DateWithTooltip timestamp={row.completed_at} /> : ""}
        </Td>
        <Td width={10} dataLabel={words("status")}>
          <OrderStatusLabel status={row.status.state} />
        </Td>
        <Td width={20} dataLabel={words("orders.column.progress")}>
          <OrderProgressBar serviceOrderItems={row.service_order_items} />
        </Td>
        <Td width={25} dataLabel={words("orders.column.description")}>
          {row.description || row.id}
        </Td>
        <Td dataLabel={words("options")} modifier="fitContent" isActionCell>
          <Link
            to={{
              pathname: routeManager.getUrl("OrderDetails", {
                id: row.id,
              }),
              search: location.search,
            }}
          >
            <Button variant="link">{words("showDetails")}</Button>
          </Link>
        </Td>
      </Tr>
    </Tbody>
  );
};
