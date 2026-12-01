import { words } from "@inmanta/web-console-core";
import { ResourceIdFilterField } from "./types";

/**
 * Gets the resource id filter fields of a filter drawer, in the order the drawer shows them, with
 * the texts of each field.
 */
export const getResourceIdFilterFields = (): ResourceIdFilterField[] => [
  {
    key: "type",
    label: words("type"),
    placeholder: words("resources.filters.resource.type.placeholder"),
    hint: words("resources.filters.resource.type.hint"),
  },
  {
    key: "value",
    label: words("value"),
    placeholder: words("resources.filters.resource.value.placeholder"),
    hint: words("resources.filters.resource.value.hint"),
  },
  {
    key: "agent",
    label: words("resources.filters.resource.agent.label"),
    placeholder: words("resources.filters.resource.agent.placeholder"),
    hint: words("resources.filters.resource.agent.hint"),
  },
];

/**
 * countActiveFilters.
 *
 * Counts the number of active filter values in a filter object.
 * Array values contribute their length; any other truthy value counts as one.
 * The disregardDefault flag only marks that the default filter was changed, so it doesn't count.
 *
 * @param {T} filter - The filter object to count active values in.
 * @returns {number} The total number of active filter values.
 */
export const countActiveFilters = <T extends object>(filter: T): number => {
  return Object.entries(filter).reduce((acc, [key, value]) => {
    if (!value || key === "disregardDefault") {
      return acc;
    }
    if (Array.isArray(value)) {
      return acc + value.length;
    }

    return acc + 1;
  }, 0);
};
