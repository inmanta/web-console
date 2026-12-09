import { isObject } from "@inmanta/web-console-core";
import { SearchHelper } from "@inmanta/web-console-core/Routing";
import { SettingsFilter } from "./Configuration/types";
import { TabKey } from "./types";

const searchHelper = new SearchHelper();

/**
 * Creates the path of the Settings page with the Configuration tab open and its filter set,
 * keeping the other search params, such as the environment.
 *
 * @example
 * createConfigurationTabPath({ pathname: "/settings", search: "?env=abc" }, { shownSettings: "modified" })
 * // "/settings?env=abc&state.Settings.tab=Configuration&state.Settings.filter.shownSettings=modified"
 */
export const createConfigurationTabPath = (
  location: { pathname: string; search: string },
  filter: SettingsFilter
): string => {
  const parsedSearch = searchHelper.parse(location.search);
  const state = isObject(parsedSearch.state) ? parsedSearch.state : {};
  const settingsState = isObject(state.Settings) ? state.Settings : {};
  const newSearch = searchHelper.stringify({
    ...parsedSearch,
    state: {
      ...state,
      Settings: { ...settingsState, tab: TabKey.Configuration, filter },
    },
  });

  return `${location.pathname}${newSearch}`;
};
