import { Diff } from "@inmanta/web-console-core";
import {
  getAttributeValueOrId,
  getDiffFilterWithDefaults,
  getDiffStatusCounts,
  getDrawnResourceListTbodies,
  getDrawnRowIndexes,
  getHiddenByStatusCount,
  getFilteredDiffResources,
  getResourceListGroups,
  getResourceListItems,
  getResourceListTableRows,
  hidesOnlyUnmodified,
} from "./helpers";
import { Item } from "./types";

const addedB: Item = { id: "std::File[a,path=/b]", status: "added", entries: [] };
const modifiedC: Item = { id: "std::File[a,path=/c]", status: "modified", entries: [] };
const addedA: Item = { id: "std::File[a,path=/a]", status: "added", entries: [] };
const unmodifiedD: Item = { id: "std::File[a,path=/d]", status: "unmodified", entries: [] };

describe("getAttributeValueOrId", () => {
  test.each`
    resourceId                                        | expected
    ${"std::File[internal,path=/tmp/dir1/file2]"}     | ${"/tmp/dir1/file2"}
    ${"std::File[internal,path=/tmp/dir1/file2],v=2"} | ${"/tmp/dir1/file2"}
    ${"std::File[internal,path]"}                     | ${"std::File[internal,path]"}
  `("returns $expected for $resourceId", ({ resourceId, expected }) => {
    expect(getAttributeValueOrId(resourceId)).toBe(expected);
  });
});

describe("getResourceListGroups", () => {
  it("groups the resources by status, changes first and unmodified last, each sorted by id", () => {
    expect(getResourceListGroups([unmodifiedD, addedB, modifiedC, addedA])).toEqual([
      { status: "modified", startIndex: 0, items: [modifiedC] },
      { status: "added", startIndex: 1, items: [addedA, addedB] },
      { status: "unmodified", startIndex: 3, items: [unmodifiedD] },
    ]);
  });

  it("returns no groups without resources", () => {
    expect(getResourceListGroups([])).toEqual([]);
  });
});

describe("getResourceListItems", () => {
  it("returns the resources group after group", () => {
    expect(
      getResourceListItems([
        { status: "modified", startIndex: 0, items: [modifiedC] },
        { status: "added", startIndex: 1, items: [addedA, addedB] },
      ])
    ).toEqual([modifiedC, addedA, addedB]);
  });
});

describe("getResourceListTableRows", () => {
  it("returns each group's header row, then a row per resource with its index in the list", () => {
    expect(
      getResourceListTableRows([
        { status: "modified", startIndex: 0, items: [modifiedC] },
        { status: "added", startIndex: 1, items: [addedA, addedB] },
      ])
    ).toEqual([
      { kind: "statusGroupHeader", status: "modified", resourceCount: 1 },
      { kind: "resource", item: modifiedC, itemIndex: 0 },
      { kind: "statusGroupHeader", status: "added", resourceCount: 2 },
      { kind: "resource", item: addedA, itemIndex: 1 },
      { kind: "resource", item: addedB, itemIndex: 2 },
    ]);
  });
});

describe("getDrawnRowIndexes", () => {
  const range = { startIndex: 10, endIndex: 12, overscan: 1, count: 100 };

  it("returns the rows in view and the overscan when the selected row is among them", () => {
    expect(getDrawnRowIndexes(range, 11)).toEqual([9, 10, 11, 12, 13]);
  });

  it("adds the selected row in order when it is out of view", () => {
    expect(getDrawnRowIndexes(range, 2)).toEqual([2, 9, 10, 11, 12, 13]);
  });
});

describe("getDrawnResourceListTbodies", () => {
  const ROW_HEIGHT = 10;
  const rows = getResourceListTableRows([
    { status: "modified", startIndex: 0, items: [modifiedC] },
    { status: "added", startIndex: 1, items: [addedA, addedB] },
  ]);
  const totalHeight = rows.length * ROW_HEIGHT;
  const getDrawnRow = (index: number) => ({
    index,
    start: index * ROW_HEIGHT,
    end: (index + 1) * ROW_HEIGHT,
  });

  it("splits the drawn rows into one table body per status group", () => {
    expect(
      getDrawnResourceListTbodies(rows, [0, 1, 2, 3, 4].map(getDrawnRow), totalHeight)
    ).toEqual([
      {
        status: "modified",
        rows: [
          { kind: "drawn", rowIndex: 0 },
          { kind: "drawn", rowIndex: 1 },
        ],
      },
      {
        status: "added",
        rows: [
          { kind: "drawn", rowIndex: 2 },
          { kind: "drawn", rowIndex: 3 },
          { kind: "drawn", rowIndex: 4 },
        ],
      },
    ]);
  });

  it("puts a spacer in place of the rows that aren't drawn, between and after the drawn rows", () => {
    expect(getDrawnResourceListTbodies(rows, [0, 3].map(getDrawnRow), totalHeight)).toEqual([
      { status: "modified", rows: [{ kind: "drawn", rowIndex: 0 }] },
      {
        status: "added",
        rows: [
          { kind: "spacer", height: 2 * ROW_HEIGHT, key: "spacer-before-3" },
          { kind: "drawn", rowIndex: 3 },
          { kind: "spacer", height: ROW_HEIGHT, key: "spacer-end" },
        ],
      },
    ]);
  });

  it("returns no table bodies without drawn rows", () => {
    expect(getDrawnResourceListTbodies(rows, [], totalHeight)).toEqual([]);
  });
});

describe("getDiffFilterWithDefaults", () => {
  it("fills in the default statuses while the statuses were never changed", () => {
    expect(getDiffFilterWithDefaults({ type: ["std"] })).toEqual({
      type: ["std"],
      status: Diff.defaultStatuses,
    });
  });

  it("keeps the statuses once they were changed, also when none are ticked", () => {
    expect(getDiffFilterWithDefaults({ status: ["added"] })).toEqual({ status: ["added"] });
    expect(getDiffFilterWithDefaults({ disregardDefault: true })).toEqual({
      disregardDefault: true,
    });
  });
});

const fileOnInternal: Diff.Resource = {
  resource_id: "std::File[internal,path=/etc/hosts]",
  attributes: {},
  status: "modified",
};
const serviceOnLab: Diff.Resource = {
  resource_id: "std::Service[lab-agent,name=nginx]",
  attributes: {},
  status: "added",
};
const unparsedResource: Diff.Resource = {
  resource_id: "not-a-resource-id",
  attributes: {},
  status: "modified",
};
const diffResources = [fileOnInternal, serviceOnLab, unparsedResource];

describe("getFilteredDiffResources", () => {
  test.each`
    filter                                                                 | expected
    ${{ status: ["modified", "added"] }}                                   | ${diffResources}
    ${{ status: ["added"] }}                                               | ${[serviceOnLab]}
    ${{}}                                                                  | ${[]}
    ${{ status: ["modified", "added"], type: ["FILE"] }}                   | ${[fileOnInternal]}
    ${{ status: ["modified", "added"], agent: ["lab", "intern"] }}         | ${[fileOnInternal, serviceOnLab]}
    ${{ status: ["modified", "added"], value: ["a-resource"] }}            | ${[unparsedResource]}
    ${{ status: ["modified", "added"], type: ["file"], value: ["nginx"] }} | ${[]}
  `("returns $expected.length resources for $filter", ({ filter, expected }) => {
    expect(getFilteredDiffResources(diffResources, filter)).toEqual(expected);
  });
});

describe("getDiffStatusCounts", () => {
  it("counts the resources per status, leaving out statuses without resources", () => {
    expect(getDiffStatusCounts(diffResources)).toEqual(
      new Map([
        ["modified", 2],
        ["added", 1],
      ])
    );
  });
});

describe("getHiddenByStatusCount", () => {
  const statusCounts = new Map<Diff.Status, number>([
    ["modified", 2],
    ["added", 1],
    ["unmodified", 4],
  ]);

  test.each`
    selectedStatuses                       | expected
    ${["modified", "added", "unmodified"]} | ${0}
    ${["modified", "added"]}               | ${4}
    ${["added"]}                           | ${6}
    ${[]}                                  | ${7}
  `("returns $expected for $selectedStatuses", ({ selectedStatuses, expected }) => {
    expect(getHiddenByStatusCount(statusCounts, selectedStatuses)).toBe(expected);
  });
});

describe("hidesOnlyUnmodified", () => {
  const allButUnmodified = Diff.defaultStatuses;

  test.each`
    filter                                                            | expected
    ${{ status: allButUnmodified }}                                   | ${true}
    ${{ status: [...allButUnmodified, "unmodified"] }}                | ${true}
    ${{ status: allButUnmodified.filter((s) => s !== "agent_down") }} | ${false}
    ${{ status: allButUnmodified, type: ["std::File"] }}              | ${false}
    ${{ status: [] }}                                                 | ${false}
  `("returns $expected for $filter", ({ filter, expected }) => {
    expect(hidesOnlyUnmodified(filter)).toBe(expected);
  });
});
