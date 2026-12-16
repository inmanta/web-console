import { EnvironmentSettings } from "@inmanta/web-console-core";
import { InputInfoCreator } from "./InputInfoCreator";
import type { Mock } from "vitest";

describe("InputInfoCreator", () => {
  let mockSetDraftValues: Mock;
  let inputInfoCreator: InputInfoCreator;

  // Helper function to create common definition structure
  const createDefinition = (
    name: string,
    type: string,
    defaultValue: EnvironmentSettings.Value | EnvironmentSettings.Dict,
    section = "test"
  ): EnvironmentSettings.Definition =>
    ({
      name,
      type,
      default: defaultValue,
      doc: `${name} setting`,
      recompile: false,
      update_model: false,
      agent_restart: false,
      section,
    }) as EnvironmentSettings.Definition;

  beforeEach(() => {
    mockSetDraftValues = vi.fn() as Mock;
    inputInfoCreator = new InputInfoCreator(mockSetDraftValues, {}, vi.fn());
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe("create", () => {
    it("should group input infos by section", () => {
      const definitionMap = {
        auto_deploy: createDefinition("auto_deploy", "bool", false, "deployment"),
        server_compile: createDefinition("server_compile", "bool", true, "compilation"),
      };
      const settingsMap = { auto_deploy: true, server_compile: false };
      const draftValues = { auto_deploy: false, server_compile: true };

      const result = inputInfoCreator.create(settingsMap, definitionMap, draftValues);

      expect(result).toHaveProperty("deployment");
      expect(result).toHaveProperty("compilation");
      expect(result.deployment).toHaveLength(1);
      expect(result.compilation).toHaveLength(1);
      expect(result.deployment[0].name).toBe("auto_deploy");
      expect(result.compilation[0].name).toBe("server_compile");
    });

    it("should handle empty definition map", () => {
      const result = inputInfoCreator.create({}, {}, {});
      expect(result).toEqual({});
    });
  });

  describe("input info per type", () => {
    // Helper to test input info creation with different types
    const testInputInfoCreation = (
      type: string,
      defaultValue: EnvironmentSettings.Value | EnvironmentSettings.Dict,
      savedValue: EnvironmentSettings.Value | EnvironmentSettings.Dict,
      draftValue: EnvironmentSettings.Value | EnvironmentSettings.Dict,
      additionalProps: Partial<EnvironmentSettings.Definition> = {}
    ) => {
      const definition = {
        ...createDefinition("test_setting", type, defaultValue),
        ...additionalProps,
      };
      const settingsMap = { test_setting: savedValue };
      const draftValues = { test_setting: draftValue };

      const result = inputInfoCreator.create(
        settingsMap,
        { test_setting: definition },
        draftValues
      );
      const inputInfo = result.test[0];

      expect(inputInfo.type).toBe(type === "unknown_type" ? "str" : type);
      expect(inputInfo.savedValue).toBe(savedValue);
      expect(inputInfo.value).toBe(draftValue);
      expect(inputInfo.default).toEqual(defaultValue);
      expect(typeof inputInfo.set).toBe("function");
      expect(typeof inputInfo.reset).toBe("function");
      expect(typeof inputInfo.undo).toBe("function");

      return inputInfo;
    };

    it("should create boolean input info correctly", () => {
      testInputInfoCreation("bool", false, true, false);
    });

    it("should handle undefined value with default fallback", () => {
      const definition = createDefinition("test_setting", "bool", true);
      const result = inputInfoCreator.create(
        { test_setting: false },
        { test_setting: definition },
        {}
      );
      expect(result.test[0].value).toBe(true);
    });

    it("should create integer input info correctly", () => {
      testInputInfoCreation("int", 600, 300, 450);
    });

    it("should create positive float input info correctly", () => {
      testInputInfoCreation("positive_float", 0.5, 1.0, 0.75);
    });

    it("should create enum input info correctly", () => {
      const inputInfo = testInputInfoCreation(
        "enum",
        "push_full_deploy",
        "push_incremental_deploy",
        "push_full_deploy",
        { allowed_values: ["push_full_deploy", "push_incremental_deploy"] }
      ) as EnvironmentSettings.EnumInputInfo;
      expect(inputInfo.allowed_values).toEqual(["push_full_deploy", "push_incremental_deploy"]);
    });

    it("should create dict input info correctly", () => {
      const defaultDict = { internal: "local:" };
      const initialDict = { internal: "local:", external: "remote:" };
      const currentDict = { internal: "local:" };

      testInputInfoCreation("dict", defaultDict, initialDict, currentDict);
    });

    it("should create string input info correctly", () => {
      testInputInfoCreation("str", "", "0 2 * * *", "0 3 * * *");
    });

    it("should create string input info for unknown types", () => {
      testInputInfoCreation("unknown_type", "default_value", "initial_value", "current_value");
    });
  });

  describe("input info handlers", () => {
    let inputInfo: EnvironmentSettings.BooleanInputInfo;

    beforeEach(() => {
      const definition = createDefinition("auto_deploy", "bool", false, "deployment");
      const result = inputInfoCreator.create(
        { auto_deploy: true },
        { auto_deploy: definition },
        { auto_deploy: false }
      );
      inputInfo = result.deployment[0] as EnvironmentSettings.BooleanInputInfo;
    });

    it("set, reset and undo only change the draft values", () => {
      inputInfo.set(true);
      expect(mockSetDraftValues).toHaveBeenLastCalledWith({ auto_deploy: true });

      inputInfo.reset();
      expect(mockSetDraftValues).toHaveBeenLastCalledWith({ auto_deploy: false });

      inputInfo.undo();
      expect(mockSetDraftValues).toHaveBeenLastCalledWith({ auto_deploy: true });
    });

    it("undo sets the default when the setting was never saved", () => {
      const definition = createDefinition("test_setting", "bool", true);
      const result = inputInfoCreator.create(
        {},
        { test_setting: definition },
        { test_setting: false }
      );

      result.test[0].undo();
      expect(mockSetDraftValues).toHaveBeenLastCalledWith({ test_setting: true });
    });

    it("has an unsaved change when the draft value differs from the saved value", () => {
      expect(inputInfo.hasUnsavedChange).toBe(true);

      const definition = createDefinition("test_setting", "dict", {});
      const createDictInfo = (value: EnvironmentSettings.Dict) =>
        inputInfoCreator.create(
          { test_setting: { a: 1, b: 2 } },
          { test_setting: definition },
          { test_setting: value }
        ).test[0];

      expect(createDictInfo({ a: 1, b: 2 }).hasUnsavedChange).toBe(false);
      expect(createDictInfo({ a: 1, b: 3 }).hasUnsavedChange).toBe(true);
    });
  });

  describe("edge cases", () => {
    it("should handle multiple definitions in the same section", () => {
      const definitionMap = {
        setting1: createDefinition("setting1", "bool", false),
        setting2: createDefinition("setting2", "str", ""),
      };
      const settingsMap = { setting1: true, setting2: "test" };
      const draftValues = { setting1: false, setting2: "new" };

      const result = inputInfoCreator.create(settingsMap, definitionMap, draftValues);
      expect(result.test).toHaveLength(2);
    });

    it("should handle missing values gracefully", () => {
      const definition = createDefinition("auto_deploy", "bool", false, "deployment");
      const result = inputInfoCreator.create({}, { auto_deploy: definition }, {});
      const inputInfo = result.deployment[0] as EnvironmentSettings.BooleanInputInfo;

      expect(inputInfo.savedValue).toBe(false);
      expect(inputInfo.value).toBe(false);
      expect(inputInfo.hasUnsavedChange).toBe(false);
    });
  });
});
