import { AgentStatus } from "./Agent";

/**
 * The filter of the agents list.
 */
export interface Filter {
  name?: string[];
  process_name?: string[];
  status?: AgentStatus[];
}
