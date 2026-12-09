import { getUrlStateValue } from "@inmanta/web-console-core/Common";
import { createConfigurationTabPath } from "./helpers";
import { TabKey } from "./types";

describe("createConfigurationTabPath", () => {
  it("opens the Configuration tab with the filter and keeps the other search params", () => {
    const path = createConfigurationTabPath(
      {
        pathname: "/settings",
        search: "?env=abc&state.Settings.filter.search=deploy&state.Dashboard.key=value",
      },
      { shownSettings: "modified" }
    );
    const [pathname, search] = path.split("?");
    const searchWithMark = `?${search}`;

    expect(pathname).toBe("/settings");
    expect(new URLSearchParams(searchWithMark).get("env")).toBe("abc");
    expect(getUrlStateValue(searchWithMark, { route: "Settings", key: "tab" })).toBe(
      TabKey.Configuration
    );
    expect(getUrlStateValue(searchWithMark, { route: "Settings", key: "filter" })).toEqual({
      shownSettings: "modified",
    });
    expect(getUrlStateValue(searchWithMark, { route: "Dashboard", key: "key" })).toBe("value");
  });
});
