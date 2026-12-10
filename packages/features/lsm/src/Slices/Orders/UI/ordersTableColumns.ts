import { words } from "@inmanta/web-console-core";
import { createTableColumns } from "@inmanta/web-console-ui/Presenters";

/**
 * The columns of the orders table, which shows the orders as they are.
 *
 * @example createOrdersTableColumns().getSortableColumnNames() // ["created_at"]
 */
export const createOrdersTableColumns = () =>
  createTableColumns({
    columnHeads: [
      { displayName: words("orders.column.created_at"), apiName: "created_at" },
      { displayName: words("orders.column.completed_at"), apiName: "completed_at" },
      { displayName: words("status"), apiName: "status" },
      { displayName: words("orders.column.progress"), apiName: "progress" },
      { displayName: words("orders.column.description"), apiName: "description" },
    ],
    sortableColumns: ["created_at"],
  });
