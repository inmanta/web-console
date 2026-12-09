import { words } from "@inmanta/web-console-core";
import { createTableColumns } from "@inmanta/web-console-ui/Presenters";

/**
 * The columns of the order details table, which shows the order items as they are.
 *
 * @example createOrderDetailsTablePresenter().getColumnNameForIndex(0) // "instance"
 */
export const createOrderDetailsTablePresenter = () =>
  createTableColumns({
    columnHeads: [
      { displayName: words("orders.column.instance"), apiName: "instance" },
      { displayName: words("orders.column.serviceEntity"), apiName: "service_entity" },
      { displayName: words("orders.column.action"), apiName: "action" },
      { displayName: words("status"), apiName: "status" },
    ],
    extraColumns: 1,
  });
