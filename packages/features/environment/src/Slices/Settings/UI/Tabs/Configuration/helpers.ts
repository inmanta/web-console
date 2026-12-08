import { EnvironmentSettings, words } from "@inmanta/web-console-core";
import { isEqual } from "@inmanta/web-console-core/Language/collection";
import {
  KnownSettingName,
  SETTING_CATEGORIES,
  SettingCategory,
  ShownSettings,
  knownSettings,
} from "./types";

/**
 * Checks whether the frontend has a readable label for an environment setting.
 */
const isKnownSettingName = (name: string): name is KnownSettingName =>
  Object.hasOwn(knownSettings, name);

/**
 * Finds the known category for a settings category the server sends as `section`, or undefined
 * for a category the frontend has no title for.
 */
const findSettingCategory = (category: string): SettingCategory | undefined =>
  SETTING_CATEGORIES.find((knownCategory) => knownCategory === category);

/**
 * Returns the readable label of an environment setting, or its name when the frontend has none.
 */
export const getSettingLabel = (name: string): string =>
  isKnownSettingName(name) ? words(`settings.configuration.setting.${name}`) : name;

/**
 * Returns the id of the label of an environment setting's row, which also names its input.
 */
export const getSettingLabelId = (name: string): string => `setting-${name}-label`;

/**
 * Returns the unit text shown after the number input of an environment setting, or null when it
 * has no unit.
 */
export const getSettingUnitText = (name: string): string | null => {
  const unit = isKnownSettingName(name) ? knownSettings[name].unit : null;

  return unit === null ? null : words(`settings.configuration.unit.${unit}`);
};

/**
 * Checks whether an environment setting gets a "Use with caution" label.
 */
export const needsCaution = (name: string): boolean => name === "enable_lsm_expert_mode";

/**
 * Returns the title of a settings category. A category the frontend doesn't know is shown
 * capitalized.
 */
export const getCategoryTitle = (category: string): string => {
  const knownCategory = findSettingCategory(category);

  if (knownCategory === undefined) {
    return category.charAt(0).toUpperCase() + category.slice(1);
  }

  return words(`settings.configuration.category.${knownCategory}.title`);
};

/**
 * Returns the one-line description of a settings category, or null for a category the frontend
 * doesn't know.
 */
export const getCategoryDescription = (category: string): string | null => {
  const knownCategory = findSettingCategory(category);

  if (knownCategory === undefined) {
    return null;
  }

  return words(`settings.configuration.category.${knownCategory}.description`);
};

/**
 * Orders settings categories: the known categories in their fixed order, then the other
 * categories alphabetically.
 */
export const getOrderedCategories = (categories: string[]): string[] => {
  const knownCategories = SETTING_CATEGORIES.filter((knownCategory) =>
    categories.includes(knownCategory)
  );
  const otherCategories = categories
    .filter((category) => findSettingCategory(category) === undefined)
    .sort();

  return [...knownCategories, ...otherCategories];
};

/**
 * Orders the settings of a category: the known settings in the order of `knownSettings`, then
 * the other settings alphabetically by name.
 */
export const getOrderedSettings = (
  infos: EnvironmentSettings.InputInfo[]
): EnvironmentSettings.InputInfo[] => {
  const knownSettingNames = Object.keys(knownSettings);
  const knownInfos = knownSettingNames.flatMap((name) =>
    infos.filter((info) => info.name === name)
  );
  const otherInfos = infos
    .filter((info) => !isKnownSettingName(info.name))
    .sort((a, b) => a.name.localeCompare(b.name));

  return [...knownInfos, ...otherInfos];
};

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

  const searchedTexts = [getSettingLabel(info.name), info.name, info.doc];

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
 * Formats a value of an environment setting for display: On or Off, the number with its unit,
 * Not set for an empty string, or JSON for a dict.
 */
export const formatSettingValue = (
  info: EnvironmentSettings.InputInfo,
  value: EnvironmentSettings.Value
): string => {
  if (typeof value === "boolean") {
    return value ? words("settings.configuration.on") : words("settings.configuration.off");
  }

  if (typeof value === "object") {
    return JSON.stringify(value);
  }

  if (value === "") {
    return words("settings.configuration.notSet");
  }

  const unitText = getSettingUnitText(info.name);

  if (unitText === null) {
    return String(value);
  }

  return words("settings.configuration.valueWithUnit")(String(value), unitText);
};

const SECONDS_PER_MINUTE = 60;
const SECONDS_PER_HOUR = 60 * SECONDS_PER_MINUTE;
const HOURS_PER_DAY = 24;
const SECONDS_PER_DAY = HOURS_PER_DAY * SECONDS_PER_HOUR;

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
 * Checks whether a text is a whole number of seconds.
 */
const isWholeSeconds = (text: string): boolean => /^\d+$/.test(text.trim());

/**
 * Checks whether a text is a cron expression: 5 to 7 fields separated by spaces, or a shortcut
 * such as @daily.
 */
const isCronExpression = (text: string): boolean => {
  const fields = text.trim().split(/\s+/);

  if (fields.length === 1) {
    return /^@[a-z]+$/.test(fields[0]);
  }

  return fields.length >= 5 && fields.length <= 7;
};

/**
 * Checks the deploy and repair intervals against each other: when both are a number of seconds
 * above 0, the deploy interval must be smaller than the repair interval. Returns the error for the
 * interval of the given setting, or null.
 */
const getIntervalOrderError = (
  name: string,
  draftValues: EnvironmentSettings.ValuesMap
): string | null => {
  if (name !== "autostart_agent_deploy_interval" && name !== "autostart_agent_repair_interval") {
    return null;
  }

  const deployInterval = String(draftValues.autostart_agent_deploy_interval ?? "");
  const repairInterval = String(draftValues.autostart_agent_repair_interval ?? "");

  if (!isWholeSeconds(deployInterval) || !isWholeSeconds(repairInterval)) {
    return null;
  }

  const deploySeconds = Number(deployInterval);
  const repairSeconds = Number(repairInterval);

  if (deploySeconds === 0 || repairSeconds === 0 || deploySeconds < repairSeconds) {
    return null;
  }

  if (name === "autostart_agent_deploy_interval") {
    return words("settings.configuration.error.deployIntervalNotSmaller")(repairSeconds);
  }

  return words("settings.configuration.error.repairIntervalNotLarger")(deploySeconds);
};

/**
 * Returns why the draft value of an environment setting doesn't fit its type or text format, or
 * null when it fits.
 */
const getValueFormatError = (info: EnvironmentSettings.InputInfo): string | null => {
  switch (info.type) {
    case "int": {
      const number = Number(info.value);

      return Number.isInteger(number) && number >= 0
        ? null
        : words("settings.configuration.error.wholeNumber");
    }

    case "positive_float":
      return Number(info.value) >= 0 ? null : words("settings.configuration.error.number");

    case "str": {
      const textFormat = isKnownSettingName(info.name) ? knownSettings[info.name].textFormat : null;

      if (textFormat === "cronOrEmpty") {
        return info.value === "" || isCronExpression(info.value)
          ? null
          : words("settings.configuration.error.cronOrEmpty");
      }

      if (
        textFormat === "secondsOrCron" &&
        !isWholeSeconds(info.value) &&
        !isCronExpression(info.value)
      ) {
        return words("settings.configuration.error.secondsOrCron");
      }

      return null;
    }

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
 * Returns why the draft value of an environment setting can't be saved, or null when it is valid.
 * The deploy and repair intervals are also checked against each other's draft value.
 */
export const getSettingValidationError = (
  info: EnvironmentSettings.InputInfo,
  draftValues: EnvironmentSettings.ValuesMap
): string | null => getValueFormatError(info) ?? getIntervalOrderError(info.name, draftValues);

/**
 * Returns what an interval value means: no runs for 0, a wait time for a number of seconds, or a
 * schedule for a cron expression.
 */
const getIntervalHint = (
  intervalKind: "deployInterval" | "repairInterval",
  interval: string
): string => {
  if (!isWholeSeconds(interval)) {
    return words(`settings.configuration.hint.${intervalKind}.schedule`);
  }

  const seconds = Number(interval);

  return seconds === 0
    ? words(`settings.configuration.hint.${intervalKind}.disabled`)
    : words(`settings.configuration.hint.${intervalKind}.seconds`)(formatSeconds(seconds));
};

/**
 * Returns a short explanation of the draft value of an environment setting, shown under its
 * input, or null for a setting without one.
 */
export const getSettingHint = (info: EnvironmentSettings.InputInfo): string | null => {
  switch (info.name) {
    case "autostart_agent_deploy_interval":
      return getIntervalHint("deployInterval", String(info.value));

    case "autostart_agent_repair_interval":
      return getIntervalHint("repairInterval", String(info.value));

    case "auto_full_compile":
      return info.value === ""
        ? words("settings.configuration.hint.fullCompile.none")
        : words("settings.configuration.hint.fullCompile.schedule");

    case "environment_metrics_retention": {
      const hours = Number(info.value);

      if (hours === 0) {
        return words("settings.configuration.hint.metricsRetention.disabled");
      }

      return words("settings.configuration.hint.metricsRetention.duration")(
        formatSeconds(hours * SECONDS_PER_HOUR)
      );
    }

    case "available_versions_to_keep":
      return words("settings.configuration.hint.versionsToKeep");

    default:
      return null;
  }
};

/**
 * Returns a warning about the draft value of an environment setting, shown under its input, or
 * null when there is none.
 */
export const getSettingWarning = (
  info: EnvironmentSettings.InputInfo,
  draftValues: EnvironmentSettings.ValuesMap
): string | null => {
  if (
    info.name === "auto_full_compile" &&
    info.value !== "" &&
    draftValues.server_compile === false
  ) {
    return words("settings.configuration.warning.fullCompileWithoutServerCompile");
  }

  if (info.name === "enable_lsm_expert_mode" && info.value === true) {
    return words("settings.configuration.warning.expertMode");
  }

  return null;
};

/**
 * Returns the warnings to read before saving the unsaved changes: agents restart, the environment
 * loses its protection, expert mode turns on, or the server stops compiling.
 */
export const getSaveWarnings = (unsavedInfos: EnvironmentSettings.InputInfo[]): string[] => {
  const warnings: string[] = [];
  const findUnsavedInfo = (name: string) => unsavedInfos.find((info) => info.name === name);

  if (unsavedInfos.some((info) => info.agent_restart)) {
    warnings.push(words("settings.configuration.review.warning.agentRestart"));
  }

  if (findUnsavedInfo("protected_environment")?.value === false) {
    warnings.push(words("settings.configuration.review.warning.protectionOff"));
  }

  if (findUnsavedInfo("enable_lsm_expert_mode")?.value === true) {
    warnings.push(words("settings.configuration.review.warning.expertModeOn"));
  }

  if (findUnsavedInfo("server_compile")?.value === false) {
    warnings.push(words("settings.configuration.review.warning.serverCompileOff"));
  }

  return warnings;
};
