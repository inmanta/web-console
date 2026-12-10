import { EnvironmentSettings } from "@inmanta/web-console-core";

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
 * The guidance the Configuration tab adds to a specific environment setting, on top of what its
 * definition says. A key set to null means the setting has no such guidance.
 */
export interface SettingGuidance {
  /** Whether the row shows a "Use with caution" label. */
  needsCaution: boolean;

  /** Returns a short explanation of the draft value, shown under the input. */
  getHint: ((info: EnvironmentSettings.InputInfo) => string) | null;

  /**
   * Returns a warning about the draft value, shown under the input, or null when the draft value
   * needs none. Some warnings depend on the draft value of another setting.
   */
  getWarning:
    | ((
        info: EnvironmentSettings.InputInfo,
        draftValues: EnvironmentSettings.ValuesMap
      ) => string | null)
    | null;

  /**
   * Returns a warning to read before saving the draft value, or null when saving it needs none.
   */
  getSaveWarning: ((info: EnvironmentSettings.InputInfo) => string | null) | null;
}
