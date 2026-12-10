import { EnvironmentSettings, words } from "@inmanta/web-console-core";
import { isEqual } from "@inmanta/web-console-core/Language/collection";
import { SettingGuidance, ShownSettings } from "./types";

/**
 * Formats the name of an environment setting or category as readable text: underscores become
 * spaces and the first letter is capitalized.
 *
 * @example formatSettingName("auto_deploy") // "Auto deploy"
 */
export const formatSettingName = (name: string): string => {
  const text = name.replaceAll("_", " ");

  return text.charAt(0).toUpperCase() + text.slice(1);
};

/**
 * Formats the name of a settings category, which the server sends as the `section` of its
 * settings, as a readable title.
 */
export const formatCategoryTitle = (category: string): string => formatSettingName(category);

/**
 * Returns the readable label of an environment setting: the title from its annotations, or its
 * formatted name when it has none.
 */
export const getSettingLabel = (definition: EnvironmentSettings.Definition): string =>
  definition.annotations?.web_title ?? formatSettingName(definition.name);

/**
 * Returns the id of the label of an environment setting's row, which also names its input.
 */
export const getSettingLabelId = (name: string): string => `setting-${name}-label`;

/**
 * Orders settings categories alphabetically.
 */
export const getOrderedCategories = (categories: string[]): string[] => [...categories].sort();

/**
 * Orders the settings of a category alphabetically by name.
 */
export const getOrderedSettings = (
  infos: EnvironmentSettings.InputInfo[]
): EnvironmentSettings.InputInfo[] => [...infos].sort((a, b) => a.name.localeCompare(b.name));

/**
 * Checks whether the saved value of an environment setting differs from its default.
 */
export const isChangedFromDefault = (info: EnvironmentSettings.InputInfo): boolean =>
  !isEqual(info.savedValue, info.default);

/**
 * Checks whether an environment setting counts as modified: its saved value differs from the
 * default, or its draft value differs from the saved value. A protected setting is set by the
 * project, so it never counts as modified.
 */
export const isModified = (info: EnvironmentSettings.InputInfo): boolean =>
  !info.protected && (isChangedFromDefault(info) || info.hasUnsavedChange);

/**
 * Returns the values that differ from the saved value of their setting. A setting that was never
 * saved compares against its default.
 */
export const getUnsavedValues = (
  values: EnvironmentSettings.ValuesMap,
  settings: EnvironmentSettings.ValuesMap,
  definition: EnvironmentSettings.DefinitionMap
): EnvironmentSettings.ValuesMap =>
  Object.fromEntries(
    Object.entries(values).filter(([name, value]) => {
      const savedValue = Object.hasOwn(settings, name) ? settings[name] : definition[name].default;

      return !isEqual(value, savedValue);
    })
  );

/**
 * Checks whether a parsed JSON object only holds the values a dict setting allows: text, numbers
 * and true/false.
 */
export const isSettingDict = (value: Record<string, unknown>): value is EnvironmentSettings.Dict =>
  Object.values(value).every((entry) => ["string", "number", "boolean"].includes(typeof entry));

/**
 * Returns the draft value of every environment setting, keyed by setting name.
 */
export const getDraftValues = (
  infos: EnvironmentSettings.InputInfo[]
): EnvironmentSettings.ValuesMap =>
  Object.fromEntries(infos.map((info) => [info.name, info.value]));

/**
 * Checks whether the label, name or doc of an environment setting contains the search text,
 * ignoring case. An empty search matches every setting.
 */
export const matchesSearch = (info: EnvironmentSettings.InputInfo, search: string): boolean => {
  const query = search.trim().toLowerCase();

  if (query === "") {
    return true;
  }

  const searchedTexts = [getSettingLabel(info), info.name, info.doc];

  return searchedTexts.some((text) => text.toLowerCase().includes(query));
};

/**
 * Returns the settings of each category that match the search and the shown settings. Every
 * category stays in the result, also when none of its settings match.
 */
export const getMatchingSettings = (
  infos: EnvironmentSettings.SectionnedInputInfo,
  search: string,
  shownSettings: ShownSettings
): EnvironmentSettings.SectionnedInputInfo => {
  const matchingSettings: EnvironmentSettings.SectionnedInputInfo = {};

  for (const [category, categoryInfos] of Object.entries(infos)) {
    matchingSettings[category] = categoryInfos.filter(
      (info) => matchesSearch(info, search) && (shownSettings === "all" || isModified(info))
    );
  }

  return matchingSettings;
};

/**
 * Formats a value of an environment setting for display: On or Off, Not set for an empty string,
 * JSON for a dict, or the value itself.
 */
export const formatSettingValue = (value: EnvironmentSettings.Value): string => {
  if (typeof value === "boolean") {
    return value ? words("settings.configuration.on") : words("settings.configuration.off");
  }

  if (typeof value === "object") {
    return JSON.stringify(value);
  }

  if (value === "") {
    return words("settings.configuration.notSet");
  }

  return String(value);
};

const SECONDS_PER_MINUTE = 60;
const SECONDS_PER_HOUR = 60 * SECONDS_PER_MINUTE;
const SECONDS_PER_DAY = 24 * SECONDS_PER_HOUR;

/**
 * Formats a number of seconds in the largest unit that divides it: days, hours, minutes or
 * seconds.
 */
export const formatSeconds = (seconds: number): string => {
  if (seconds % SECONDS_PER_DAY === 0) {
    return words("settings.configuration.duration.days")(seconds / SECONDS_PER_DAY);
  }

  if (seconds % SECONDS_PER_HOUR === 0) {
    return words("settings.configuration.duration.hours")(seconds / SECONDS_PER_HOUR);
  }

  if (seconds % SECONDS_PER_MINUTE === 0) {
    return words("settings.configuration.duration.minutes")(seconds / SECONDS_PER_MINUTE);
  }

  return words("settings.configuration.duration.seconds")(seconds);
};

/**
 * Returns why the draft value of an environment setting doesn't fit its type, or null when it
 * fits.
 */
export const getSettingValidationError = (info: EnvironmentSettings.InputInfo): string | null => {
  switch (info.type) {
    case "int": {
      const number = Number(info.value);

      return Number.isInteger(number) && number >= 0
        ? null
        : words("settings.configuration.error.wholeNumber");
    }

    case "positive_float":
      return Number(info.value) >= 0 ? null : words("settings.configuration.error.number");

    case "dict": {
      const missingKeys = Object.keys(info.default).filter((key) => !(key in info.value));

      return missingKeys.length === 0
        ? null
        : words("settings.configuration.error.missingDefaultKeys")(missingKeys.join(", "));
    }

    default:
      return null;
  }
};

/**
 * Returns what an interval value means: no runs for 0, a wait time for a number of seconds, or a
 * schedule for a cron expression.
 */
const getIntervalHint = (
  intervalKind: "deployInterval" | "repairInterval",
  interval: string
): string => {
  if (!/^\d+$/.test(interval.trim())) {
    return words(`settings.configuration.hint.${intervalKind}.schedule`);
  }

  const seconds = Number(interval);

  return seconds === 0
    ? words(`settings.configuration.hint.${intervalKind}.disabled`)
    : words(`settings.configuration.hint.${intervalKind}.seconds`)(formatSeconds(seconds));
};

/**
 * The guidance of the environment settings that have any, keyed by setting name. A setting the
 * server renames loses its guidance until this map follows, and never gets the wrong one.
 */
const settingGuidance: Record<string, SettingGuidance> = {
  autostart_agent_deploy_interval: {
    needsCaution: false,
    getHint: (info) => getIntervalHint("deployInterval", String(info.value)),
    getWarning: null,
    getSaveWarning: null,
  },
  autostart_agent_repair_interval: {
    needsCaution: false,
    getHint: (info) => getIntervalHint("repairInterval", String(info.value)),
    getWarning: null,
    getSaveWarning: null,
  },
  auto_full_compile: {
    needsCaution: false,
    getHint: (info) =>
      info.value === ""
        ? words("settings.configuration.hint.fullCompile.none")
        : words("settings.configuration.hint.fullCompile.schedule"),
    getWarning: (info, draftValues) =>
      info.value !== "" && draftValues.server_compile === false
        ? words("settings.configuration.warning.fullCompileWithoutServerCompile")
        : null,
    getSaveWarning: null,
  },
  available_versions_to_keep: {
    needsCaution: false,
    getHint: () => words("settings.configuration.hint.versionsToKeep"),
    getWarning: null,
    getSaveWarning: null,
  },
  enable_lsm_expert_mode: {
    needsCaution: true,
    getHint: null,
    getWarning: (info) =>
      info.value === true ? words("settings.configuration.warning.expertMode") : null,
    getSaveWarning: (info) =>
      info.value === true ? words("settings.configuration.review.warning.expertModeOn") : null,
  },
  protected_environment: {
    needsCaution: false,
    getHint: null,
    getWarning: null,
    getSaveWarning: (info) =>
      info.value === false ? words("settings.configuration.review.warning.protectionOff") : null,
  },
  server_compile: {
    needsCaution: false,
    getHint: null,
    getWarning: null,
    getSaveWarning: (info) =>
      info.value === false ? words("settings.configuration.review.warning.serverCompileOff") : null,
  },
};

/**
 * Returns the guidance of an environment setting, or null for a setting without any.
 */
const getSettingGuidance = (name: string): SettingGuidance | null =>
  Object.hasOwn(settingGuidance, name) ? settingGuidance[name] : null;

/**
 * Checks whether an environment setting gets a "Use with caution" label.
 */
export const needsCaution = (name: string): boolean =>
  getSettingGuidance(name)?.needsCaution ?? false;

/**
 * Returns a short explanation of the draft value of an environment setting, shown under its
 * input, or null for a setting without one.
 */
export const getSettingHint = (info: EnvironmentSettings.InputInfo): string | null =>
  getSettingGuidance(info.name)?.getHint?.(info) ?? null;

/**
 * Returns a warning about the draft value of an environment setting, shown under its input, or
 * null when there is none.
 */
export const getSettingWarning = (
  info: EnvironmentSettings.InputInfo,
  draftValues: EnvironmentSettings.ValuesMap
): string | null => getSettingGuidance(info.name)?.getWarning?.(info, draftValues) ?? null;

/**
 * Returns the warnings to read before saving the unsaved changes: agents restart, plus the save
 * warning of each changed setting that has one.
 */
export const getSaveWarnings = (unsavedInfos: EnvironmentSettings.InputInfo[]): string[] => {
  const warnings: string[] = [];

  if (unsavedInfos.some((info) => info.agent_restart)) {
    warnings.push(words("settings.configuration.review.warning.agentRestart"));
  }

  for (const info of unsavedInfos) {
    const saveWarning = getSettingGuidance(info.name)?.getSaveWarning?.(info) ?? null;

    if (saveWarning !== null) {
      warnings.push(saveWarning);
    }
  }

  return warnings;
};
