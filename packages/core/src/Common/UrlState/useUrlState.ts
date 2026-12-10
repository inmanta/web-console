import { useCallback, useLayoutEffect, useRef } from "react";
import { isObject, RouteKind } from "@inmanta/web-console-core";
import { SearchHelper } from "@inmanta/web-console-core/Routing/SearchHelper";
import { Location, Replace, Update, StateConfig } from "./helpers";

const searchHelper = new SearchHelper();

/**
 * Reads the value of the config's key from the URL state of its route, or the default when it is
 * not set. Returns it with a setter that replaces the URL and stays the same function across renders.
 */
export function useUrlStateHandler<Data>(
  config: StateConfig<Data>,
  location: Location,
  replace: Replace
): [Data, Update<Data>] {
  const candidateValue = getUrlStateValue(location.search, config);

  const parsedValue =
    typeof candidateValue !== "undefined" ? config.parse(candidateValue) : candidateValue;

  const currentValue = typeof parsedValue !== "undefined" ? parsedValue : config.default;

  // Stabilize the reference — if the value is deeply equal to what we had last render.
  // Reuse the previous object so we can get a stable reference.
  const stableRef = useRef<Data>(currentValue);
  if (!config.equals(stableRef.current, currentValue)) {
    stableRef.current = currentValue;
  }
  const stableValue = stableRef.current;

  // The setter reads the latest render's arguments from this ref, so it stays one function.
  const latestRef = useRef({ config, location, replace, value: stableValue });

  useLayoutEffect(() => {
    latestRef.current = { config, location, replace, value: stableValue };
  });

  const setValue = useCallback((newValue: Data) => {
    const latest = latestRef.current;

    if (latest.config.equals(newValue, latest.value)) {
      return;
    }

    latest.replace(createPathWithValue(latest.location, latest.config, newValue));
  }, []);

  return [stableValue, setValue];
}

/**
 * Creates the path of the location with the config's key set to the new value in the URL state.
 * A value equal to the default is left out of the URL.
 */
const createPathWithValue = <Data>(
  location: Location,
  config: StateConfig<Data>,
  newValue: Data
): string => {
  const serialized = config.equals(newValue, config.default)
    ? undefined
    : config.serialize(newValue);
  const newSearch = createSearchWithUrlState(location.search, config.route, {
    [config.key]: serialized,
  });

  return `${location.pathname}${newSearch}${location.hash}`;
};

/**
 * Creates a search with the given keys set in the URL state of a route. The other keys of that
 * route, the state of other routes and the other search params stay as they are. A key set to
 * undefined is left out.
 *
 * @example
 * createSearchWithUrlState("?env=abc", "Settings", { tab: "Configuration" })
 * // "?env=abc&state.Settings.tab=Configuration"
 */
export const createSearchWithUrlState = (
  search: string,
  route: RouteKind,
  routeStateValues: Record<string, unknown>
): string => {
  const parsedSearch = searchHelper.parse(search);
  const state = getKeyOrEmpty(parsedSearch, "state");
  const routeState = getKeyOrEmpty(state, route);

  return searchHelper.stringify({
    ...parsedSearch,
    state: {
      ...state,
      [route]: {
        ...routeState,
        ...routeStateValues,
      },
    },
  });
};

/**
 * Returns the unparsed value of a key in the URL state of a route, read from a location search,
 * or undefined when it is not set.
 */
export const getUrlStateValue = (
  search: string,
  { route, key }: Pick<StateConfig<unknown>, "route" | "key">
): unknown => {
  const state = getKeyOrEmpty(searchHelper.parse(search), "state");

  return getKeyOrEmpty(state, route)[key];
};

const getKeyOrEmpty = (obj: Record<string, unknown>, key: string) => {
  const candidate = obj[key];

  return isObject(candidate) ? candidate : {};
};
