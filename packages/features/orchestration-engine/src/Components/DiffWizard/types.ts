import { ComponentType } from "react";
import { LabelProps } from "@patternfly/react-core";
import { CheckSquareIcon, PlusIcon, QuestionIcon, TrashIcon } from "@patternfly/react-icons";
import { VscDiffModified } from "react-icons/vsc";
import { Diff } from "@inmanta/web-console-core";

export interface Item {
  id: string;
  status: Diff.Status;
  entries: EntryInfo[];
}

export interface EntryInfo {
  title: string;
  fromValue: string;
  toValue: string;
}

/**
 * The display text of the two sides of a diff, e.g. "Current state" and "v412".
 */
export interface DiffSideLabels {
  fromLabel: string;
  toLabel: string;
}

/**
 * Every status, in the order of the status groups in the resource list, changes first. A record,
 * so a new status doesn't compile until it has a place here.
 */
const RESOURCE_LIST_STATUSES: Record<Diff.Status, true> = {
  modified: true,
  added: true,
  deleted: true,
  agent_down: true,
  undefined: true,
  skipped_for_undefined: true,
  unmodified: true,
};

/** The order of the status groups in the resource list, changes first. */
export const RESOURCE_LIST_STATUS_ORDER = Object.keys(RESOURCE_LIST_STATUSES) as Diff.Status[];

/**
 * The color of the label for each diff status: changes orange, the statuses the diff couldn't be
 * determined for blue, unmodified green.
 */
export const DIFF_STATUS_LABEL_COLORS: Record<Diff.Status, LabelProps["color"]> = {
  modified: "orange",
  added: "orange",
  deleted: "orange",
  agent_down: "blue",
  undefined: "blue",
  skipped_for_undefined: "blue",
  unmodified: "green",
};

/**
 * The icon of each diff status in its label: an outlined box with a dot for modified, a plus for added, a trash can for
 * deleted, a question mark for the statuses the diff couldn't be determined for, a checked box for
 * unmodified.
 */
export const DIFF_STATUS_ICONS: Record<Diff.Status, ComponentType> = {
  modified: VscDiffModified,
  added: PlusIcon,
  deleted: TrashIcon,
  agent_down: QuestionIcon,
  undefined: QuestionIcon,
  skipped_for_undefined: QuestionIcon,
  unmodified: CheckSquareIcon,
};

/**
 * The resources of one status in the resource list.
 */
export interface ResourceListGroup {
  status: Diff.Status;

  /** The index of the group's first resource among all resources of the list. */
  startIndex: number;
  items: Item[];
}

/**
 * A row of the resource list table: the header of a status group, or a resource.
 */
export type ResourceListTableRow =
  | {
      kind: "statusGroupHeader";
      status: Diff.Status;
      resourceCount: number;
    }
  | {
      kind: "resource";
      item: Item;

      /** The index of the resource among all resources of the list, group after group. */
      itemIndex: number;
    };

/**
 * A row of a drawn table body of the resource list: a drawn row of the table, or a spacer that
 * takes the height of a run of rows that aren't drawn.
 */
export type ResourceListTbodyRow =
  { kind: "drawn"; rowIndex: number } | { kind: "spacer"; height: number; key: string };

/**
 * The drawn rows of one status group of the resource list, which go in one table body.
 */
export interface ResourceListTbody {
  status: Diff.Status;
  rows: ResourceListTbodyRow[];
}

/** Resource row height in px at the default font size. */
export const RESOURCE_ROW_ESTIMATED_HEIGHT = 56;

/** Status group header row height in px at the default font size. */
export const STATUS_GROUP_HEADER_ROW_ESTIMATED_HEIGHT = 37.5;

/** The URL state key that holds the id of the resource whose diff is shown. */
export const SELECTED_RESOURCE_URL_STATE_KEY = "resource";

/**
 * The filters on the resources of a diff, kept in the URL. A resource shows when its status is
 * ticked and its id matches every other filter that has values.
 */
export interface DiffFilter {
  /** The statuses to show. Unset shows the default statuses, everything but unmodified. */
  status?: Diff.Status[];

  /** Parts of the resource type, any of which the type of a resource must contain. */
  type?: string[];

  /** Parts of the agent name, any of which the agent of a resource must contain. */
  agent?: string[];

  /** Parts of the id value, any of which the id value of a resource must contain. */
  value?: string[];

  /** Set once the statuses were changed, so an unset status means none are ticked. */
  disregardDefault?: boolean;
}

/** How the filter fields that aren't string lists are stored in the URL. */
export const DIFF_FILTER_URL_KEYS: Record<string, "Boolean"> = { disregardDefault: "Boolean" };

/**
 * The parts of a resource id that the resource id filters match, one per ResourceIdFilterKey.
 */
export interface ResourceIdParts {
  /** The resource type, e.g. "std::File", or null when the id doesn't parse. */
  type: string | null;

  /** The agent name, or null when the id doesn't parse. */
  agent: string | null;

  /** The attribute value, like the path of a file, or the whole id when it doesn't parse. */
  value: string;
}
