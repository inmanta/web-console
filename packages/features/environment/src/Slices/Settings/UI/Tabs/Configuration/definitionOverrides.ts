/**
 * Fills in the readable title of the environment setting definitions, which the server doesn't
 * send yet. The rest of the Configuration tab only reads the title from the definitions, so
 * removing this module is all that's left once the server sends it.
 *
 * TODO: remove once https://github.com/inmanta/inmanta-core/issues/11327 is done.
 */
import { EnvironmentSettings, words } from "@inmanta/web-console-core";

/**
 * Creates the annotations to add to the definition of each known environment setting, keyed by
 * setting name.
 */
const createDefinitionOverrides = (): Record<string, EnvironmentSettings.SettingAnnotations> => ({
  auto_deploy: { web_title: words("settings.configuration.setting.auto_deploy") },
  autostart_on_start: { web_title: words("settings.configuration.setting.autostart_on_start") },
  autostart_agent_deploy_interval: {
    web_title: words("settings.configuration.setting.autostart_agent_deploy_interval"),
  },
  autostart_agent_repair_interval: {
    web_title: words("settings.configuration.setting.autostart_agent_repair_interval"),
  },
  redeploy_failed_on_export: {
    web_title: words("settings.configuration.setting.redeploy_failed_on_export"),
  },
  reset_deploy_progress_on_start: {
    web_title: words("settings.configuration.setting.reset_deploy_progress_on_start"),
  },
  server_compile: { web_title: words("settings.configuration.setting.server_compile") },
  auto_full_compile: { web_title: words("settings.configuration.setting.auto_full_compile") },
  recompile_backoff: { web_title: words("settings.configuration.setting.recompile_backoff") },
  lsm_partial_compile: { web_title: words("settings.configuration.setting.lsm_partial_compile") },
  enable_batched_partial_compiles: {
    web_title: words("settings.configuration.setting.enable_batched_partial_compiles"),
  },
  enable_lsm_transfer_optimization: {
    web_title: words("settings.configuration.setting.enable_lsm_transfer_optimization"),
  },
  enable_lsm_expert_mode: {
    web_title: words("settings.configuration.setting.enable_lsm_expert_mode"),
  },
  available_versions_to_keep: {
    web_title: words("settings.configuration.setting.available_versions_to_keep"),
  },
  resource_action_logs_retention: {
    web_title: words("settings.configuration.setting.resource_action_logs_retention"),
  },
  notification_retention: {
    web_title: words("settings.configuration.setting.notification_retention"),
  },
  environment_metrics_retention: {
    web_title: words("settings.configuration.setting.environment_metrics_retention"),
  },
  protected_environment: {
    web_title: words("settings.configuration.setting.protected_environment"),
  },
});

/**
 * Returns the definitions with the annotations of the known settings added. An annotation the
 * server sends itself wins over the added one.
 */
export const applyDefinitionOverrides = (
  definitionMap: EnvironmentSettings.DefinitionMap
): EnvironmentSettings.DefinitionMap => {
  const definitionOverrides = createDefinitionOverrides();

  return Object.fromEntries(
    Object.entries(definitionMap).map(([name, definition]) => {
      if (!Object.hasOwn(definitionOverrides, name)) {
        return [name, definition];
      }

      return [
        name,
        {
          ...definition,
          annotations: { ...definitionOverrides[name], ...definition.annotations },
        },
      ];
    })
  );
};
