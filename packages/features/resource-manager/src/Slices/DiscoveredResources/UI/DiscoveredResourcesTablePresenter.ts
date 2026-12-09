import { words } from "@inmanta/web-console-core";
import { createTableColumns } from "@inmanta/web-console-ui/Presenters";

/**
 * The columns of the discovered resources table, which shows the resources as they are. No column
 * is sortable yet, as the API does not support it.
 *
 * @example createDiscoveredResourcesTablePresenter().getSortableColumnNames() // []
 */
export const createDiscoveredResourcesTablePresenter = () =>
  createTableColumns({
    columnHeads: [
      { displayName: words("type"), apiName: "type" },
      { displayName: words("agent"), apiName: "agent" },
      { displayName: words("value"), apiName: "value" },
    ],
  });
