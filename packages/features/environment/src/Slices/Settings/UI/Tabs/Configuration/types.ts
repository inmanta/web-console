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
 * The duration units environment settings use, as codes of the shared unit catalogue, so their
 * text comes from the same words as the unit input.
 */
export type SettingDurationUnit = "s" | "h" | "d";

/**
 * The unit a numeric environment setting is expressed in, shown after its number input: a
 * duration, or a number of versions.
 */
export type SettingUnit = SettingDurationUnit | "versions";

/**
 * The format a text setting expects: a cron expression or empty, or a number of seconds or a
 * cron expression.
 */
export type SettingTextFormat = "cronOrEmpty" | "secondsOrCron";

interface KnownSettingDisplay {
  unit: SettingUnit | null;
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
  recompile_backoff: { unit: "s", textFormat: null },
  lsm_partial_compile: { unit: null, textFormat: null },
  enable_batched_partial_compiles: { unit: null, textFormat: null },
  enable_lsm_transfer_optimization: { unit: null, textFormat: null },
  enable_lsm_expert_mode: { unit: null, textFormat: null },
  available_versions_to_keep: { unit: "versions", textFormat: null },
  resource_action_logs_retention: { unit: "d", textFormat: null },
  notification_retention: { unit: "d", textFormat: null },
  environment_metrics_retention: { unit: "h", textFormat: null },
  protected_environment: { unit: null, textFormat: null },
} satisfies Record<string, KnownSettingDisplay>;

export type KnownSettingName = keyof typeof knownSettings;
