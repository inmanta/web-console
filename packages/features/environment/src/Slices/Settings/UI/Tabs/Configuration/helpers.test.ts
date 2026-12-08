import { words } from "@inmanta/web-console-core";
import type { Value, ValuesMap } from "@inmanta/web-console-core/Domain/EnvironmentSettings";
import { EnvironmentSettings } from "@inmanta/web-console-test-utils";
import { InputInfoCreator } from "./InputInfoCreator";
import {
  formatSeconds,
  formatSettingValue,
  getCategoryDescription,
  getCategoryTitle,
  getDraftValues,
  getMatchingSettings,
  getOrderedCategories,
  getOrderedSettings,
  getSaveWarnings,
  getSettingHint,
  getSettingLabel,
  getSettingUnitText,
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
  new InputInfoCreator(vi.fn()).create(
    EnvironmentSettings.base.settings,
    EnvironmentSettings.base.definition,
    draftValues
  );

const infos = createInfos();

/**
 * Returns the info of a fixture setting, with `draftValue` as its draft value when given. Its saved
 * value stays the fixture's.
 */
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

describe("getSettingLabel", () => {
  it("returns the readable label of a known setting", () => {
    expect(getSettingLabel("auto_deploy")).toBe(
      words("settings.configuration.setting.auto_deploy")
    );
  });

  it("returns the name of a setting without a label", () => {
    expect(getSettingLabel("push_on_auto_deploy")).toBe("push_on_auto_deploy");
  });
});

describe("getSettingUnitText", () => {
  it("returns the unit of a numeric setting", () => {
    expect(getSettingUnitText("notification_retention")).toBe(
      words("settings.configuration.unit.days")
    );
  });

  it("returns null for a setting without a unit", () => {
    expect(getSettingUnitText("auto_deploy")).toBeNull();
    expect(getSettingUnitText("push_on_auto_deploy")).toBeNull();
  });
});

describe("needsCaution", () => {
  it("is true for expert mode only", () => {
    expect(needsCaution("enable_lsm_expert_mode")).toBe(true);
    expect(needsCaution("auto_deploy")).toBe(false);
    expect(needsCaution("push_on_auto_deploy")).toBe(false);
  });
});

describe("getCategoryTitle and getCategoryDescription", () => {
  it("return the title and description of a known category", () => {
    expect(getCategoryTitle("deploy")).toBe(words("settings.configuration.category.deploy.title"));
    expect(getCategoryDescription("deploy")).toBe(
      words("settings.configuration.category.deploy.description")
    );
  });

  it("capitalize an unknown category and give it no description", () => {
    expect(getCategoryTitle("resources")).toBe("Resources");
    expect(getCategoryDescription("resources")).toBeNull();
  });
});

describe("getOrderedCategories", () => {
  it("lists the known categories in their order, then the other categories alphabetically", () => {
    expect(getOrderedCategories(["unknown", "storage", "resources", "deploy"])).toEqual([
      "deploy",
      "storage",
      "resources",
      "unknown",
    ]);
  });
});

describe("getOrderedSettings", () => {
  it("lists the known settings in their order, then the other settings alphabetically", () => {
    const settings = [
      "push_on_auto_deploy",
      "recompile_backoff",
      "autostart_splay",
      "auto_deploy",
    ].map(getInfo);

    expect(getOrderedSettings(settings).map((info) => info.name)).toEqual([
      "auto_deploy",
      "recompile_backoff",
      "autostart_splay",
      "push_on_auto_deploy",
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
    expect(matchesSearch(autoDeploy, getSettingLabel("auto_deploy").toUpperCase())).toBe(true);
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
    const matchingSettings = getMatchingSettings(infos, "retention", "all");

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
  const draftValues = getDraftValues(Object.values(infos).flat());

  it("accepts whole numbers of 0 or more for an integer setting", () => {
    const retention = "resource_action_logs_retention";

    expect(getSettingValidationError(getInfo(retention, 0), draftValues)).toBeNull();
    expect(getSettingValidationError(getInfo(retention, 1.5), draftValues)).toBe(
      words("settings.configuration.error.wholeNumber")
    );
    expect(getSettingValidationError(getInfo(retention, -1), draftValues)).toBe(
      words("settings.configuration.error.wholeNumber")
    );
  });

  it("accepts numbers of 0 or more for a positive float setting", () => {
    const backoff = "recompile_backoff";

    expect(getSettingValidationError(getInfo(backoff, 0.1), draftValues)).toBeNull();
    expect(getSettingValidationError(getInfo(backoff, 0), draftValues)).toBeNull();
    expect(getSettingValidationError(getInfo(backoff, -0.1), draftValues)).toBe(
      words("settings.configuration.error.number")
    );
  });

  it("accepts a cron expression with 5 to 7 fields, a shortcut, or empty, for the scheduled full compile", () => {
    const fullCompile = "auto_full_compile";
    const cronOrEmptyError = words("settings.configuration.error.cronOrEmpty");

    expect(getSettingValidationError(getInfo(fullCompile, ""), draftValues)).toBeNull();
    expect(getSettingValidationError(getInfo(fullCompile, "0 2 * * *"), draftValues)).toBeNull();
    expect(getSettingValidationError(getInfo(fullCompile, "@daily"), draftValues)).toBeNull();
    expect(getSettingValidationError(getInfo(fullCompile, "0 2 *"), draftValues)).toBe(
      cronOrEmptyError
    );
    expect(getSettingValidationError(getInfo(fullCompile, "   "), draftValues)).toBe(
      cronOrEmptyError
    );
  });

  it("accepts a number of seconds or a cron expression for the deploy interval", () => {
    const deployInterval = "autostart_agent_deploy_interval";
    const secondsOrCronError = words("settings.configuration.error.secondsOrCron");

    expect(getSettingValidationError(getInfo(deployInterval, "600"), draftValues)).toBeNull();
    expect(getSettingValidationError(getInfo(deployInterval, "0 2 * * *"), draftValues)).toBeNull();
    expect(getSettingValidationError(getInfo(deployInterval, "abc"), draftValues)).toBe(
      secondsOrCronError
    );
    expect(getSettingValidationError(getInfo(deployInterval, ""), draftValues)).toBe(
      secondsOrCronError
    );
  });

  it("requires the deploy interval in seconds to be smaller than the repair interval", () => {
    const deployInterval = getInfo("autostart_agent_deploy_interval");
    const repairInterval = getInfo("autostart_agent_repair_interval");
    const invalidDraftValues = {
      ...draftValues,
      autostart_agent_deploy_interval: 3600,
      autostart_agent_repair_interval: 600,
    };

    expect(getSettingValidationError(deployInterval, invalidDraftValues)).toBe(
      words("settings.configuration.error.deployIntervalNotSmaller")(600)
    );
    expect(getSettingValidationError(repairInterval, invalidDraftValues)).toBe(
      words("settings.configuration.error.repairIntervalNotLarger")(3600)
    );
    expect(
      getSettingValidationError(deployInterval, {
        ...invalidDraftValues,
        autostart_agent_repair_interval: 0,
      })
    ).toBeNull();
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

  it("explains the metrics retention in days or hours, and 0", () => {
    // The fixture has no metrics retention, so another int setting stands in for it.
    const getMetricsRetention = (hours: number) => ({
      ...getInfo("resource_action_logs_retention", hours),
      name: "environment_metrics_retention",
    });
    const duration = words("settings.configuration.hint.metricsRetention.duration");

    expect(getSettingHint(getMetricsRetention(24))).toBe(duration("1 day"));
    expect(getSettingHint(getMetricsRetention(25))).toBe(duration("25 hours"));
    expect(getSettingHint(getMetricsRetention(0))).toBe(
      words("settings.configuration.hint.metricsRetention.disabled")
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

  it("has no warnings for changes without side effects", () => {
    expect(getSaveWarnings([getInfo("auto_deploy")])).toEqual([]);
  });
});

describe("formatSettingValue", () => {
  it("shows a boolean as On or Off", () => {
    expect(formatSettingValue(getInfo("auto_deploy"), true)).toBe(
      words("settings.configuration.on")
    );
    expect(formatSettingValue(getInfo("auto_deploy"), false)).toBe(
      words("settings.configuration.off")
    );
  });

  it("shows a number with its unit, or alone without one", () => {
    expect(formatSettingValue(getInfo("resource_action_logs_retention"), 7)).toBe(
      words("settings.configuration.valueWithUnit")("7", words("settings.configuration.unit.days"))
    );
    expect(formatSettingValue(getInfo("autostart_splay"), 10)).toBe("10");
  });

  it("shows an empty string as Not set", () => {
    expect(formatSettingValue(getInfo("auto_full_compile"), "")).toBe(
      words("settings.configuration.notSet")
    );
  });

  it("shows a dict as JSON", () => {
    expect(formatSettingValue(getInfo("autostart_agent_map"), { internal: "local:" })).toBe(
      JSON.stringify({ internal: "local:" })
    );
  });
});
