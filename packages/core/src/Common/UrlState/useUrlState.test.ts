import { createSearchWithUrlState, getUrlStateValue } from "./useUrlState";

describe("createSearchWithUrlState", () => {
  it("sets the keys in the route's state and keeps the other search params and state", () => {
    const search = createSearchWithUrlState(
      "?env=abc&state.Resources.filter.search=deploy&state.Agents.key=value",
      "Resources",
      { tab: "Details", filter: { status: "failed" } }
    );

    expect(new URLSearchParams(search).get("env")).toBe("abc");
    expect(getUrlStateValue(search, { route: "Resources", key: "tab" })).toBe("Details");
    expect(getUrlStateValue(search, { route: "Resources", key: "filter" })).toEqual({
      status: "failed",
    });
    expect(getUrlStateValue(search, { route: "Agents", key: "key" })).toBe("value");
  });

  it("leaves out a key set to undefined", () => {
    const search = createSearchWithUrlState("?env=abc&state.Resources.tab=Logs", "Resources", {
      tab: undefined,
    });

    expect(getUrlStateValue(search, { route: "Resources", key: "tab" })).toBeUndefined();
  });
});
