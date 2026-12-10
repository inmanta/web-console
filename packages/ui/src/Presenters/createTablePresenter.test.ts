import { createTableColumns, createTablePresenter } from "./createTablePresenter";

const columnHeads = [
  { displayName: "Name", apiName: "name" },
  { displayName: "Status", apiName: "status" },
];

const columns = createTableColumns({
  columnHeads,
  sortableColumns: ["name"],
  extraColumns: 2,
});

test("numberOfColumns adds the extra non-data columns to the column heads", () => {
  expect(columns.getNumberOfColumns()).toBe(columnHeads.length + 2);
});

test("getColumnHeadDisplayNames returns the display names in order", () => {
  expect(columns.getColumnHeadDisplayNames()).toEqual(columnHeads.map((head) => head.displayName));
});

test("maps a column index to its api name, and anything out of range to undefined", () => {
  expect(columns.getColumnNameForIndex(0)).toBe(columnHeads[0].apiName);
  expect(columns.getColumnNameForIndex(columnHeads.length - 1)).toBe(
    columnHeads[columnHeads.length - 1].apiName
  );
  expect(columns.getColumnNameForIndex(-1)).toBeUndefined();
  // The extra (action) columns sit past the data columns and have no api name.
  expect(columns.getColumnNameForIndex(columnHeads.length)).toBeUndefined();
});

test("maps an api name to its column index, and unknown or missing names to -1", () => {
  expect(columns.getIndexForColumnName(columnHeads[1].apiName)).toBe(1);
  expect(columns.getIndexForColumnName("does_not_exist")).toBe(-1);
  expect(columns.getIndexForColumnName(undefined)).toBe(-1);
});

test("getSortableColumnNames returns the configured sortable columns", () => {
  expect(columns.getSortableColumnNames()).toEqual(["name"]);
});

test("createTablePresenter adds the row mapper to the columns", () => {
  const presenter = createTablePresenter<{ name: string }, string>({
    columnHeads,
    sortableColumns: ["name"],
    createRows: (items) => items.map(({ name }) => name),
  });

  expect(presenter.createRows([{ name: "a" }, { name: "b" }])).toEqual(["a", "b"]);
  expect(presenter.getSortableColumnNames()).toEqual(["name"]);
  expect(presenter.getNumberOfColumns()).toBe(columnHeads.length);
});
