import type {
  AttributeModel,
  EmbeddedEntity,
  FormTabDefinition,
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
    | {
        kind: "Attribute";
        model: AttributeModel;

        /** Whether the entity the attribute belongs to has it in its `key_attributes`. */
        isKeyAttribute: boolean;
      }
    | { kind: "EmbeddedEntity"; model: EmbeddedEntity }
    | { kind: "InterServiceRelation"; model: InterServiceRelation }
  );

/**
 * A row of the attribute list that shows an attribute.
 */
export type AttributeItem = Extract<AttributeListItem, { kind: "Attribute" }>;

/**
 * A `${...}` placeholder in the `web_suggested_values` of an attribute, which the forms fill in.
 */
export interface SuggestionPlaceholder {
  /** The placeholder as the model has it, e.g. `${form.site}`. */
  text: string;

  /** What the placeholder stands for. With a `sourceItem`, a link to that item follows it. */
  help: string;

  /**
   * The field that fills in the placeholder, or the embedded entity that field is in. Null when it
   * isn't filled in from a field.
   */
  sourceItem: AttributeListItem | null;
}

/**
 * Rows of the attribute list that show together.
 */
export interface AttributeListGroup {
  /** The form tab that heads the group, null for a group without a header. */
  formTab: FormTabDefinition | null;

  items: AttributeListItem[];
}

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
 * The width of the terms in the attribute details, so `web_suggested_values` fits on one line and the
 * values of the fields and annotations line up.
 */
export const DESCRIPTION_LIST_TERM_WIDTH = { default: "12rem" };

/**
 * The longest JSON value, in characters, that shows on one line instead of in a code block.
 */
export const INLINE_JSON_VALUE_MAX_LENGTH = 60;

/**
 * The most lines a collapsed code block shows.
 */
export const COLLAPSED_CODE_BLOCK_MAX_LINE_COUNT = 10;

/**
 * The most characters a collapsed code block shows, so a long line that wraps also collapses.
 */
export const COLLAPSED_CODE_BLOCK_MAX_LENGTH = 600;

/**
 * The most labels a collapsed list of suggested values shows.
 */
export const COLLAPSED_SUGGESTED_VALUES_MAX_COUNT = 10;

/**
 * The key of the selected list item's path in the URL state of the Service Details page.
 */
export const SELECTED_ATTRIBUTE_LIST_ITEM_URL_STATE_KEY = "attribute";

export const ATTRIBUTE_PATH_SEPARATOR = ".";
