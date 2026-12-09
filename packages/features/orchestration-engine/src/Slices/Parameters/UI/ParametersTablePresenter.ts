import { words } from "@inmanta/web-console-core";
import { createTableColumns } from "@inmanta/web-console-ui/Presenters";

/**
 * The columns of the parameters table, which shows the parameters as they are.
 *
 * @example createParametersTablePresenter().getSortableColumnNames() // ["name", "source", "updated"]
 */
export const createParametersTablePresenter = () =>
  createTableColumns({
    columnHeads: [
      { displayName: words("name"), apiName: "name" },
      { displayName: words("lastUpdated"), apiName: "updated" },
      { displayName: words("parameters.columns.source"), apiName: "source" },
      { displayName: words("value"), apiName: "value" },
    ],
    sortableColumns: ["name", "source", "updated"],
  });
