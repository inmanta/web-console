import { words } from "@inmanta/web-console-core";
import { createTableColumns } from "@inmanta/web-console-ui/Presenters";

/**
 * The columns of the desired states table, which shows the versions as they are. No column is sortable.
 */
export const createDesiredStatesTablePresenter = () =>
  createTableColumns({
    columnHeads: [
      { displayName: words("date"), apiName: "date" },
      { displayName: words("version"), apiName: "version" },
      { displayName: words("status"), apiName: "status" },
      { displayName: words("desiredState.columns.resources"), apiName: "total" },
      { displayName: words("desiredState.columns.labels"), apiName: "labels" },
    ],
    extraColumns: 2,
  });
