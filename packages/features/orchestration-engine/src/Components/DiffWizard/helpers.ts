import { defaultRangeExtractor, Range, VirtualItem } from "@tanstack/react-virtual";
import { Diff, Resource } from "@inmanta/web-console-core";
import { RESOURCE_ID_FILTER_KEYS } from "@inmanta/web-console-ui/Utils/ResourceIdFilterFields";
import {
  DiffFilter,
  Item,
  RESOURCE_LIST_STATUS_ORDER,
  ResourceIdParts,
  ResourceListGroup,
  ResourceListTableRow,
  ResourceListTbody,
} from "./types";

/**
 * Gets the parts of a resource id that the resource id filters match: its type, agent and id
 * value. An id that doesn't parse has no type or agent, and its whole id is its value.
 */
const getResourceIdParts = (resourceId: string): ResourceIdParts => {
  const id = Resource.IdParser.parse(resourceId);

  return {
    type: id?.entityType ?? null,
    agent: id?.agentName ?? null,
    value: id?.attributeValue ?? resourceId,
  };
};

/**
 * Gets the attribute value of a resource id, like the path of a file, to name the resource in
 * short. Returns the whole id when it can't be parsed.
 */
export const getAttributeValueOrId = (resourceId: string): string =>
  getResourceIdParts(resourceId).value;

/**
 * Groups the resources of a diff by status, in the order of the resource list, each group sorted
 * by resource id. Statuses without resources get no group.
 */
export const getResourceListGroups = (items: Item[]): ResourceListGroup[] => {
  const groups: ResourceListGroup[] = [];
  let startIndex = 0;

  RESOURCE_LIST_STATUS_ORDER.forEach((status) => {
    const groupItems = items
      .filter((item) => item.status === status)
      .sort((a, b) => a.id.localeCompare(b.id));

    if (groupItems.length > 0) {
      groups.push({ status, startIndex, items: groupItems });
      startIndex += groupItems.length;
    }
  });

  return groups;
};

/**
 * Gets the resources of the resource list in the order they show, group after group.
 */
export const getResourceListItems = (groups: ResourceListGroup[]): Item[] =>
  groups.flatMap((group) => group.items);

/**
 * Gets the rows of the resource list table in the order they show: for each status group, its
 * header row, then a row per resource.
 */
export const getResourceListTableRows = (groups: ResourceListGroup[]): ResourceListTableRow[] =>
  groups.flatMap((group): ResourceListTableRow[] => [
    { kind: "statusGroupHeader", status: group.status, resourceCount: group.items.length },
    ...group.items.map((item, indexInGroup): ResourceListTableRow => ({
      kind: "resource",
      item,
      itemIndex: group.startIndex + indexInGroup,
    })),
  ]);

/**
 * Gets the indexes of the resource list rows to draw: the rows in view and a few around them, plus
 * the selected row, so it keeps focus when it scrolls out of view.
 */
export const getDrawnRowIndexes = (range: Range, selectedRowIndex: number): number[] => {
  const indexes = defaultRangeExtractor(range);

  if (indexes.includes(selectedRowIndex)) {
    return indexes;
  }

  return [...indexes, selectedRowIndex].sort((a, b) => a - b);
};

/**
 * Gets the table bodies of the drawn rows of the resource list, one per status group. Before each
 * drawn row that doesn't follow the previous one, and after the last, a spacer takes the height of
 * the rows that aren't drawn, so the table keeps the height of all its rows.
 */
export const getDrawnResourceListTbodies = (
  rows: ResourceListTableRow[],
  drawnRows: Pick<VirtualItem, "index" | "start" | "end">[],
  totalHeight: number
): ResourceListTbody[] => {
  const tbodies: ResourceListTbody[] = [];
  let previousEnd = 0;

  drawnRows.forEach(({ index, start, end }) => {
    const row = rows[index];
    const status = row.kind === "statusGroupHeader" ? row.status : row.item.status;
    let tbody = tbodies.at(-1);

    if (!tbody || tbody.status !== status) {
      tbody = { status, rows: [] };
      tbodies.push(tbody);
    }

    if (start > previousEnd) {
      tbody.rows.push({
        kind: "spacer",
        height: start - previousEnd,
        key: `spacer-before-${index}`,
      });
    }

    tbody.rows.push({ kind: "drawn", rowIndex: index });
    previousEnd = end;
  });

  const lastTbody = tbodies.at(-1);

  if (lastTbody && totalHeight > previousEnd) {
    lastTbody.rows.push({ kind: "spacer", height: totalHeight - previousEnd, key: "spacer-end" });
  }

  return tbodies;
};

/**
 * Gets the diff filter with the default statuses filled in, as long as the statuses were never
 * changed. Once they were, an unset status means none are ticked.
 */
export const getDiffFilterWithDefaults = (filter: DiffFilter): DiffFilter =>
  !filter.disregardDefault && !filter.status ? { ...filter, status: Diff.defaultStatuses } : filter;

/**
 * Gets the resources of a diff that the filter shows: a ticked status, and for each resource id
 * filter with values, an id part that contains one of them, ignoring case.
 */
export const getFilteredDiffResources = (
  resources: Diff.Resource[],
  filter: DiffFilter
): Diff.Resource[] => {
  const statuses = filter.status ?? [];
  const idFilters = RESOURCE_ID_FILTER_KEYS.map((key) => ({
    key,
    values: (filter[key] ?? []).map((value) => value.toLocaleLowerCase()),
  })).filter(({ values }) => values.length > 0);

  return resources.filter((resource) => {
    if (!statuses.includes(resource.status)) {
      return false;
    }

    if (idFilters.length === 0) {
      return true;
    }

    const idParts = getResourceIdParts(resource.resource_id);

    return idFilters.every(({ key, values }) => {
      const idPart = idParts[key]?.toLocaleLowerCase();

      return idPart !== undefined && values.some((value) => idPart.includes(value));
    });
  });
};

/**
 * Counts the resources of a diff per status, in one pass. Statuses without resources are left
 * out.
 */
export const getDiffStatusCounts = (resources: Diff.Resource[]): Map<Diff.Status, number> => {
  const counts = new Map<Diff.Status, number>();

  resources.forEach((resource) => {
    counts.set(resource.status, (counts.get(resource.status) ?? 0) + 1);
  });

  return counts;
};

/**
 * Counts the resources whose status isn't selected, from the number of resources per status.
 */
export const getHiddenByStatusCount = (
  statusCounts: Map<Diff.Status, number>,
  selectedStatuses: Diff.Status[]
): number => {
  let hiddenCount = 0;

  statusCounts.forEach((count, status) => {
    if (!selectedStatuses.includes(status)) {
      hiddenCount += count;
    }
  });

  return hiddenCount;
};

/**
 * Whether the filter hides nothing but unmodified resources: every other status is ticked and no
 * resource id filter has values. A diff that shows no resource under such a filter has only
 * unmodified resources. Expects the filter with its defaults filled in (`getDiffFilterWithDefaults`):
 * a raw `{}` from the URL means the default statuses.
 */
export const hidesOnlyUnmodified = (filter: DiffFilter): boolean =>
  RESOURCE_LIST_STATUS_ORDER.every(
    (status) => status === "unmodified" || (filter.status ?? []).includes(status)
  ) && RESOURCE_ID_FILTER_KEYS.every((key) => (filter[key]?.length ?? 0) === 0);
