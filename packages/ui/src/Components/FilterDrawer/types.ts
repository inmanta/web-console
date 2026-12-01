/** The filter keys of the parts of a resource id: its type, value and agent. */
export type ResourceIdFilterKey = "type" | "value" | "agent";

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
