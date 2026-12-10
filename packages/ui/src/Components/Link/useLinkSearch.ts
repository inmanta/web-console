import { useLocation } from "react-router";
import { SearchHelper } from "@inmanta/web-console-core/Routing";

/**
 * The search of a link: the given one, or else the current search, reduced to the environment
 * with `envOnly`.
 *
 * @param {string} [search] - The search to use instead of the current one
 * @param {boolean} [envOnly] - Keeps only the environment of the current search
 * @returns {string} The search of the link
 */
export const useLinkSearch = (search?: string, envOnly?: boolean): string => {
  const { search: currentSearch } = useLocation();

  if (search) {
    return search;
  }

  return envOnly ? new SearchHelper().keepEnvOnly(currentSearch) : currentSearch;
};
