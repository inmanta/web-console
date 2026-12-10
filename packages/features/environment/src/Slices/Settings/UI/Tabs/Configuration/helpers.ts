import { EnvironmentSettings, words } from "@inmanta/web-console-core";
import { isEqual } from "@inmanta/web-console-core/Language/collection";
import { environmentMessages } from "../../../../../messages";
import { ShownSettings } from "./types";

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
 * Checks whether the environment feature has a message for the key.
 */
const isEnvironmentMessageKey = (key: string): key is keyof typeof environmentMessages =>
  Object.hasOwn(environmentMessages, key);

/**
 * Returns the readable label of an environment setting: its message in words when it has one, or
 * its formatted name otherwise.
 *
 * TODO: use the title from the setting definition once
 * https://github.com/inmanta/inmanta-core/issues/11327 is done.
 */
export const getSettingLabel = (name: string): string => {
  const labelKey = `settings.configuration.setting.${name}`;

  if (!isEnvironmentMessageKey(labelKey)) {
    return formatSettingName(name);
  }

  const label = words(labelKey);

  return typeof label === "string" ? label : formatSettingName(name);
};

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
 * Returns the saved value of an environment setting, or its default when it was never saved.
 */
export const getSavedValue = (
  settings: EnvironmentSettings.ValuesMap,
  definition: EnvironmentSettings.Definition
): EnvironmentSettings.Value => settings[definition.name] ?? definition.default;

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
 * Returns how many environment settings have a saved value that differs from their default. A
 * protected setting is set by the project, so it isn't counted, as in the Modified filter.
 */
export const getChangedFromDefaultCount = ({
  settings,
  definition,
}: EnvironmentSettings.EnvironmentSettings): number =>
  Object.values(definition).filter(
    (settingDefinition) =>
      !settingDefinition.protected &&
      !isEqual(getSavedValue(settings, settingDefinition), settingDefinition.default)
  ).length;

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
    Object.entries(values).filter(
      ([name, value]) => !isEqual(value, getSavedValue(settings, definition[name]))
    )
  );

/**
 * Checks whether a parsed JSON object only holds the values a dict setting allows: text, numbers
 * and true/false.
 */
export const isSettingDict = (value: Record<string, unknown>): value is EnvironmentSettings.Dict =>
  Object.values(value).every((entry) => ["string", "number", "boolean"].includes(typeof entry));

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
