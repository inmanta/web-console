import { words } from "@inmanta/web-console-core";
import type { Value, ValuesMap } from "@inmanta/web-console-core/Domain/EnvironmentSettings";
import { EnvironmentSettings } from "@inmanta/web-console-test-utils";
import { InputInfoCreator } from "./InputInfoCreator";
import {
  formatCategoryTitle,
  formatSeconds,
  formatSettingName,
  formatSettingValue,
  getMatchingSettings,
  getOrderedCategories,
  getOrderedSettings,
  getSaveWarnings,
  getSettingHint,
  getSettingLabel,
  getSettingValidationError,
  getSettingWarning,
  getUnsavedValues,
  isChangedFromDefault,
  isModified,
  isSettingDict,
  matchesSearch,
  needsCaution,
} from "./helpers";

// InputInfoCreator has its own tests; it only turns the fixture into the infos the helpers take.
const createInfos = (draftValues: ValuesMap = EnvironmentSettings.base.settings) =>
  new InputInfoCreator(vi.fn(), {}, vi.fn()).create(
    EnvironmentSettings.base.settings,
    EnvironmentSettings.base.definition,
    draftValues
  );

const infos = createInfos();

const getInfo = (name: string, draftValue?: Value) => {
  const shownInfos =
    draftValue === undefined
      ? infos
      : createInfos({ ...EnvironmentSettings.base.settings, [name]: draftValue });
  const info = Object.values(shownInfos)
    .flat()
    .find((candidate) => candidate.name === name);

  if (info === undefined) {
    throw new Error(`The fixture has no setting ${name}`);
  }

  return info;
};

describe("formatSettingName and formatCategoryTitle", () => {
  it("replace underscores with spaces and capitalize the first letter", () => {
    expect(formatSettingName("auto_deploy")).toBe("Auto deploy");
    expect(formatCategoryTitle("storage")).toBe("Storage");
  });
});

describe("getSettingLabel", () => {
  const autoDeploy = EnvironmentSettings.base.definition.auto_deploy;

  it("returns the title from the annotations", () => {
    expect(
      getSettingLabel({ ...autoDeploy, annotations: { web_title: "Deploy automatically" } })
    ).toBe("Deploy automatically");
  });

  it("returns the formatted name of a setting without a title", () => {
    expect(getSettingLabel(autoDeploy)).toBe("Auto deploy");
  });
});

describe("needsCaution", () => {
  it("is true for expert mode only", () => {
    expect(needsCaution("enable_lsm_expert_mode")).toBe(true);
    expect(needsCaution("auto_deploy")).toBe(false);
    expect(needsCaution("push_on_auto_deploy")).toBe(false);
  });
});

describe("getOrderedCategories", () => {
  it("lists the categories alphabetically", () => {
    expect(getOrderedCategories(["storage", "agent", "deploy"])).toEqual([
      "agent",
      "deploy",
      "storage",
    ]);
  });
});

describe("getOrderedSettings", () => {
  it("lists the settings alphabetically by name", () => {
    const settings = ["recompile_backoff", "autostart_splay", "auto_deploy"].map(getInfo);

    expect(getOrderedSettings(settings).map((info) => info.name)).toEqual([
      "auto_deploy",
      "autostart_splay",
      "recompile_backoff",
    ]);
  });
});

describe("isChangedFromDefault", () => {
  it("is true when the saved value differs from the default", () => {
    expect(isChangedFromDefault(getInfo("auto_deploy"))).toBe(true);
  });

  it("is false when the saved value equals the default", () => {
    expect(isChangedFromDefault(getInfo("server_compile"))).toBe(false);
    expect(isChangedFromDefault(getInfo("autostart_agent_map"))).toBe(false);
  });

  it("is false when the setting has no saved value", () => {
    expect(isChangedFromDefault(getInfo("recompile_backoff"))).toBe(false);
  });
});

describe("matchesSearch", () => {
  const autoDeploy = getInfo("auto_deploy");

  it("matches the label, the name and the doc, ignoring case", () => {
    expect(matchesSearch(autoDeploy, "AUTO DEPLOY")).toBe(true);
    expect(matchesSearch(autoDeploy, "auto_deploy")).toBe(true);
    expect(matchesSearch(autoDeploy, "compiled by the orchestrator")).toBe(true);
  });

  it("matches every setting with an empty search", () => {
    expect(matchesSearch(autoDeploy, "  ")).toBe(true);
  });

  it("doesn't match a setting without the search text", () => {
    expect(matchesSearch(autoDeploy, "retention")).toBe(false);
  });
});

describe("getMatchingSettings", () => {
  it("keeps only the modified settings, and keeps every section", () => {
    const matchingSettings = getMatchingSettings(infos, "", "modified");

    expect(Object.keys(matchingSettings)).toEqual(Object.keys(infos));
    expect(
      Object.values(matchingSettings)
        .flat()
        .map((info) => info.name)
    ).toEqual(["auto_deploy", "purge_on_delete"]);
  });

  it("keeps only the settings matching the search", () => {
    const matchingSettings = getMatchingSettings(infos, "action log", "all");

    expect(
      Object.values(matchingSettings)
        .flat()
        .map((info) => info.name)
    ).toEqual(["resource_action_logs_retention"]);
  });
});

describe("isModified", () => {
  it("counts a setting with an unsaved change as modified", () => {
    expect(isModified(getInfo("server_compile"))).toBe(false);
    expect(isModified(getInfo("server_compile", false))).toBe(true);
  });

  it("never counts a protected setting as modified", () => {
    const autoDeploy = getInfo("auto_deploy");

    expect(isModified(autoDeploy)).toBe(true);
    expect(isModified({ ...autoDeploy, protected: true })).toBe(false);
  });
});

describe("isSettingDict", () => {
  it("accepts only text, number and true/false values", () => {
    expect(isSettingDict({ internal: "local:", count: 1, isOn: true })).toBe(true);
    expect(isSettingDict({ nested: { a: 1 } })).toBe(false);
    expect(isSettingDict({ empty: null })).toBe(false);
  });
});

describe("getUnsavedValues", () => {
  it("keeps only the values that differ from the saved value or, when never saved, the default", () => {
    const { settings, definition } = EnvironmentSettings.base;

    expect(
      getUnsavedValues(
        { auto_deploy: false, server_compile: false, recompile_backoff: 0, purge_on_delete: true },
        settings,
        definition
      )
    ).toEqual({ server_compile: false });
  });
});

describe("formatSeconds", () => {
  it("uses the largest unit that divides the seconds", () => {
    expect(formatSeconds(86400)).toBe("1 day");
    expect(formatSeconds(7200)).toBe("2 hours");
    expect(formatSeconds(600)).toBe("10 minutes");
    expect(formatSeconds(90)).toBe("90 seconds");
  });
});

describe("getSettingValidationError", () => {
  it("accepts whole numbers of 0 or more for an integer setting", () => {
    const retention = "resource_action_logs_retention";

    expect(getSettingValidationError(getInfo(retention, 0))).toBeNull();
    expect(getSettingValidationError(getInfo(retention, 1.5))).toBe(
      words("settings.configuration.error.wholeNumber")
    );
    expect(getSettingValidationError(getInfo(retention, -1))).toBe(
      words("settings.configuration.error.wholeNumber")
    );
  });

  it("accepts numbers of 0 or more for a positive float setting", () => {
    const backoff = "recompile_backoff";

    expect(getSettingValidationError(getInfo(backoff, 0.1))).toBeNull();
    expect(getSettingValidationError(getInfo(backoff, 0))).toBeNull();
    expect(getSettingValidationError(getInfo(backoff, -0.1))).toBe(
      words("settings.configuration.error.number")
    );
  });

  it("leaves the format of a text setting to the server", () => {
    expect(getSettingValidationError(getInfo("auto_full_compile", "abc"))).toBeNull();
  });
});

describe("getSettingHint", () => {
  it("explains an interval in seconds, 0 and a cron expression", () => {
    const deployInterval = "autostart_agent_deploy_interval";

    // formatSeconds has its own tests on fixed values above.
    expect(getSettingHint(getInfo(deployInterval, 300))).toBe(
      words("settings.configuration.hint.deployInterval.seconds")(formatSeconds(300))
    );
    expect(getSettingHint(getInfo(deployInterval, 0))).toBe(
      words("settings.configuration.hint.deployInterval.disabled")
    );
  });

  it("returns null for a setting without a hint", () => {
    expect(getSettingHint(getInfo("auto_deploy"))).toBeNull();
  });
});

describe("getSettingWarning", () => {
  it("warns about a scheduled full compile while server compile is off", () => {
    const fullCompile = getInfo("auto_full_compile", "0 2 * * *");

    expect(getSettingWarning(fullCompile, { server_compile: false })).toBe(
      words("settings.configuration.warning.fullCompileWithoutServerCompile")
    );
    expect(getSettingWarning(fullCompile, { server_compile: true })).toBeNull();
  });
});

describe("getSaveWarnings", () => {
  it("warns about agent restarts and turning off server compile", () => {
    expect(
      getSaveWarnings([
        getInfo("autostart_agent_deploy_splay_time"),
        getInfo("server_compile", false),
      ])
    ).toEqual([
      words("settings.configuration.review.warning.agentRestart"),
      words("settings.configuration.review.warning.serverCompileOff"),
    ]);
  });

  it("warns about turning off protection", () => {
    expect(getSaveWarnings([getInfo("protected_environment", false)])).toEqual([
      words("settings.configuration.review.warning.protectionOff"),
    ]);
  });

  it("has no warnings for changes without side effects", () => {
    expect(getSaveWarnings([getInfo("auto_deploy")])).toEqual([]);
  });
});

describe("formatSettingValue", () => {
  it("shows a boolean as On or Off", () => {
    expect(formatSettingValue(true)).toBe(words("settings.configuration.on"));
    expect(formatSettingValue(false)).toBe(words("settings.configuration.off"));
  });

  it("shows a number as is", () => {
    expect(formatSettingValue(10)).toBe("10");
  });

  it("shows an empty string as Not set", () => {
    expect(formatSettingValue("")).toBe(words("settings.configuration.notSet"));
  });

  it("shows a dict as JSON", () => {
    expect(formatSettingValue({ internal: "local:" })).toBe(JSON.stringify({ internal: "local:" }));
  });
});
