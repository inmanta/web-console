import React from "react";
import { ButtonVariant } from "@patternfly/react-core";
import { Tbody, Tr, Td } from "@patternfly/react-table";
import { words } from "@inmanta/web-console-core";
import { ServiceOrder } from "@inmanta/web-console-core/Domain/serviceOrderModel";
import { OrderProgressBar } from "@inmanta/web-console-feature-lsm/Components/OrderProgressBar";
import { OrderStatusLabel } from "@inmanta/web-console-feature-lsm/Components/OrderStatusLabel";
import { DateWithTooltip } from "@inmanta/web-console-ui/Components/DateWithTooltip";
import { RouteLink } from "@inmanta/web-console-ui/Components/Link";

interface Props {
  row: ServiceOrder;
}

/**
 * A row of the orders table: the high-level information of the order and a link to its details page.
 *
 * @param row ServiceOrder
 * @returns ReactNode
 */
export const OrdersTableRow: React.FC<Props> = ({ row }) => {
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
          <RouteLink
            kind="OrderDetails"
            params={{ id: row.id }}
            buttonVariant={ButtonVariant.link}
            fitContent
          >
            {words("showDetails")}
          </RouteLink>
        </Td>
      </Tr>
    </Tbody>
  );
};
