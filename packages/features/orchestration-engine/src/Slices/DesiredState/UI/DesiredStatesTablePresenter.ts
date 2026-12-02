import { words } from "@inmanta/web-console-core";
import { DesiredStateVersion } from "@inmanta/web-console-core/Domain/DesiredStateVersion";
import { createTablePresenter } from "@inmanta/web-console-ui/Presenters";

/**
 * Table presenter for the desired states view. Rows are the versions unchanged, and no column is sortable.
 *
 * @example createDesiredStatesTablePresenter().getNumberOfColumns() // 7
 */
export const createDesiredStatesTablePresenter = () =>
  createTablePresenter<DesiredStateVersion, DesiredStateVersion>({
    columnHeads: [
      { displayName: words("date"), apiName: "date" },
      { displayName: words("version"), apiName: "version" },
      { displayName: words("status"), apiName: "status" },
      { displayName: words("desiredState.columns.resources"), apiName: "total" },
      { displayName: words("desiredState.columns.labels"), apiName: "labels" },
    ],
    extraColumns: 2,
    createRows: (versions) => versions,
  });

export type DesiredStatesTablePresenter = ReturnType<typeof createDesiredStatesTablePresenter>;
