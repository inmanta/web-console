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
