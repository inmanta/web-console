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
