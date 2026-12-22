import type {
  AttributeModel,
  EmbeddedEntity,
  InterServiceRelation,
  RelationAttribute,
} from "@inmanta/web-console-core";

/**
 * Where a row of the attribute list sits in the service entity, whatever kind of field it shows.
 */
interface AttributeListItemPaths {
  /** The names from the service down to the item, joined with dots, e.g. `circuits.csp_endpoint`. */
  path: string;

  /** The path of the embedded entity the item belongs to, "" for the service itself. */
  parentPath: string;
}

/**
 * A row of the attribute list: an attribute, an embedded entity or an inter-service relation of
 * the service entity, at any nesting level, with its model as the API sends it.
 */
export type AttributeListItem = AttributeListItemPaths &
  (
    | { kind: "Attribute"; model: AttributeModel }
    | { kind: "EmbeddedEntity"; model: EmbeddedEntity }
    | { kind: "InterServiceRelation"; model: InterServiceRelation }
  );

/**
 * A row of the attribute list that shows an embedded entity, the only kind that opens a level.
 */
export type EmbeddedEntityListItem = Extract<AttributeListItem, { kind: "EmbeddedEntity" }>;

/**
 * How many entries an embedded entity or inter-service relation can have.
 */
export type ArityLimits = Pick<RelationAttribute, "lower_limit" | "upper_limit">;

type Modifier = "r" | "rw" | "rw+";

/**
 * Every modifier the model has, from the least to the most editable.
 */
export const MODIFIERS: Modifier[] = ["r", "rw", "rw+"];

/**
 * The longest default value, in characters, that shows on one line instead of in a code block.
 */
export const INLINE_DEFAULT_VALUE_MAX_LENGTH = 60;

/**
 * The key of the selected list item's path in the URL state of the Service Details page.
 */
export const SELECTED_ATTRIBUTE_LIST_ITEM_URL_STATE_KEY = "attribute";

export const ATTRIBUTE_PATH_SEPARATOR = ".";

/**
 * The height of the window below the tabs, so the list and the details scroll and the page doesn't.
 */
export const ATTRIBUTES_PANEL_HEIGHT = "max(400px, calc(100vh - 312px))";
