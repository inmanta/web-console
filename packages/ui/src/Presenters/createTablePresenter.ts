export interface ColumnHead {
  apiName: string;
  displayName: string;
}

/**
 * The columns of a table: their heads, which ones sort, and how a column index maps to its api name.
 * Built by createTableColumns, for a table that shows its items as they are.
 */
export interface TableColumns {
  getColumnHeads(): readonly ColumnHead[];
  getColumnHeadDisplayNames(): string[];
  getNumberOfColumns(): number;
  getColumnNameForIndex(index: number): string | undefined;
  getIndexForColumnName(columnName?: string): number;
  getSortableColumnNames(): string[];
}

/**
 * The columns of a table and how its items become rows. Built by createTablePresenter. Context
 * is the extra input createRows needs (void when a table needs none).
 */
export interface TablePresenter<Source, Row, Context = void> extends TableColumns {
  createRows(sourceData: Source[], context: Context): Row[];
}

/**
 * Config for the columns of a table: the column heads and, optionally, the sortable columns and
 * any extra non-data columns (actions, expand toggles) that still count towards the number of columns.
 */
interface TableColumnsConfig {
  columnHeads: readonly ColumnHead[];
  sortableColumns?: string[];
  extraColumns?: number;
}

interface TablePresenterConfig<Source, Row, Context> extends TableColumnsConfig {
  createRows: (sourceData: Source[], context: Context) => Row[];
}

/**
 * Build the columns of a table that shows its items as they are.
 *
 * @example
 * createTableColumns({ columnHeads, sortableColumns: ["name"] })
 */
export function createTableColumns({
  columnHeads,
  sortableColumns = [],
  extraColumns = 0,
}: TableColumnsConfig): TableColumns {
  const numberOfColumns = columnHeads.length + extraColumns;

  return {
    getColumnHeads: () => columnHeads,
    getColumnHeadDisplayNames: () => columnHeads.map((columnHead) => columnHead.displayName),
    getNumberOfColumns: () => numberOfColumns,
    getColumnNameForIndex: (index) =>
      index > -1 && index < columnHeads.length ? columnHeads[index].apiName : undefined,
    getIndexForColumnName: (columnName) =>
      columnHeads.findIndex((columnHead) => columnHead.apiName === columnName),
    getSortableColumnNames: () => sortableColumns,
  };
}

/**
 * Build a table presenter: the columns of a table and the mapper that turns its items into rows.
 * Context defaults to void; set it when createRows needs more than the source data.
 *
 * @example
 * createTablePresenter<Agent, AgentRow>({ columnHeads, createRows: (agents) => agents.map(toRow) })
 */
export function createTablePresenter<Source, Row, Context = void>({
  createRows,
  ...columns
}: TablePresenterConfig<Source, Row, Context>): TablePresenter<Source, Row, Context> {
  return { ...createTableColumns(columns), createRows };
}
