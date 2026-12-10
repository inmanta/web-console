import { words } from "@inmanta/web-console-core";
import { createTableColumns } from "@inmanta/web-console-ui/Presenters";

/**
 * The columns of the Facts table, which shows the facts as they are.
 *
 * @example createFactsTableColumns().getSortableColumnNames() // ["name", "resource_id"]
 */
export const createFactsTableColumns = () =>
  createTableColumns({
    columnHeads: [
      { displayName: words("name"), apiName: "name" },
      { displayName: words("updated"), apiName: "updated" },
      { displayName: words("value"), apiName: "value" },
      { displayName: words("resourceId"), apiName: "resource_id" },
    ],
    sortableColumns: ["name", "resource_id"],
  });
