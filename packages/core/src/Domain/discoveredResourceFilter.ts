/**
 * The filter of the discovered resources list.
 */
export interface Filter {
  name?: string[];
  discovered_resource_id?: string[];
  type?: string[];
  agent?: string[];
  value?: string[];
}

export type SortKey = "discovered_resource_id";
