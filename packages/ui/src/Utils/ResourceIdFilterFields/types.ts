/** The keys of the resource id filters, in the order the filter drawers show them. */
export const RESOURCE_ID_FILTER_KEYS = ["type", "value", "agent"] as const;

/** The filter keys that hold the type, value and agent filters of a resource id. */
export type ResourceIdFilterKey = (typeof RESOURCE_ID_FILTER_KEYS)[number];

/**
 * The texts of a resource id filter field in a filter drawer.
 */
export interface ResourceIdFilterField {
  key: ResourceIdFilterKey;
  label: string;
  placeholder: string;

  /** Explains how a typed value matches, shown in the field's help popover. */
  hint: string;
}
