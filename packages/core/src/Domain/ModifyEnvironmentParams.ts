export interface ModifyEnvironmentParams {
  name: string;
  project_id?: string;
  repository?: string;
  branch?: string;
  icon?: string;
  description?: string;
}

/**
 * Halting stops all operations in an environment, resuming starts them again.
 */
export type HaltOrResume = "halt" | "resume";
