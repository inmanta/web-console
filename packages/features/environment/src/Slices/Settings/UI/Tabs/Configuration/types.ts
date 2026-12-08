/**
 * The categories of environment settings the frontend has a title and description for. They are
 * the `section` values the server sends, in the order the Configuration tab shows them.
 */
export type SettingCategory =
  "deploy" | "agent" | "scheduler" | "compiler" | "lsm" | "storage" | "environment";

export const SETTING_CATEGORIES: SettingCategory[] = [
  "deploy",
  "agent",
  "scheduler",
  "compiler",
  "lsm",
  "storage",
  "environment",
];

/**
 * Which settings the Configuration tab shows: all of them, or only the modified ones, whose saved
 * value differs from the default or that have an unsaved change.
 */
export type ShownSettings = "all" | "modified";

/**
 * The filter of the Configuration tab, kept in the URL. A key that is not set shows everything.
 */
export interface SettingsFilter {
  /** Text to find in the label, name or doc of a setting. */
  search?: string;

  /** Shows all settings, or only the modified ones. */
  shownSettings?: ShownSettings;

  /** The category whose settings are shown, instead of every category. */
  category?: string;
}

/**
 * The unit a numeric environment setting is expressed in, shown after its number input.
 */
export type SettingUnit = "seconds" | "hours" | "days" | "versions";

/**
 * The format a text setting expects: a cron expression or empty, or a number of seconds or a
 * cron expression.
 */
export type SettingTextFormat = "cronOrEmpty" | "secondsOrCron";

/**
 * How the Configuration tab shows an environment setting it knows, on top of its definition.
 */
interface KnownSettingDisplay {
  /** The unit shown after the number input, or null for a setting without a unit. */
  unit: SettingUnit | null;

  /** The format the text of a text setting is validated against, or null for any text. */
  textFormat: SettingTextFormat | null;
}

/**
 * The environment settings that have a readable label, keyed by setting name, in the order their
 * category card lists them. A setting the server sends that is not listed here is shown under its
 * name, without a unit, after the listed ones.
 *
 * TODO: read the unit and label from the setting definitions once the API sends them
 * (https://github.com/inmanta/inmanta-core/issues/11327).
 */
export const knownSettings = {
  auto_deploy: { unit: null, textFormat: null },
  autostart_on_start: { unit: null, textFormat: null },
  autostart_agent_deploy_interval: { unit: null, textFormat: "secondsOrCron" },
  autostart_agent_repair_interval: { unit: null, textFormat: "secondsOrCron" },
  redeploy_failed_on_export: { unit: null, textFormat: null },
  reset_deploy_progress_on_start: { unit: null, textFormat: null },
  server_compile: { unit: null, textFormat: null },
  auto_full_compile: { unit: null, textFormat: "cronOrEmpty" },
  recompile_backoff: { unit: "seconds", textFormat: null },
  lsm_partial_compile: { unit: null, textFormat: null },
  enable_batched_partial_compiles: { unit: null, textFormat: null },
  enable_lsm_transfer_optimization: { unit: null, textFormat: null },
  enable_lsm_expert_mode: { unit: null, textFormat: null },
  available_versions_to_keep: { unit: "versions", textFormat: null },
  resource_action_logs_retention: { unit: "days", textFormat: null },
  notification_retention: { unit: "days", textFormat: null },
  environment_metrics_retention: { unit: "hours", textFormat: null },
  protected_environment: { unit: null, textFormat: null },
} satisfies Record<string, KnownSettingDisplay>;

export type KnownSettingName = keyof typeof knownSettings;
