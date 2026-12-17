export interface AgentRow {
  name: string;
  last_failover?: string;
  process_id?: string;
  process_name?: string;
  unpause_on_resume?: boolean;
  paused: boolean;
  status: AgentStatus;
}

export interface Agent extends AgentRow {
  environment: string;
}

export enum AgentStatus {
  paused = "paused",
  up = "up",
  down = "down",
}

/**
 * Deploy (incremental) or repair (full) action. The value is the scheduler's agent_trigger_method
 */
export enum DeployAgentsAction {
  deploy = "push_incremental_deploy",
  repair = "push_full_deploy",
}
