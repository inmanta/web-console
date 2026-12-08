import { EnvironmentSettings } from "@inmanta/web-console-core";
import { groupBy, isEqual } from "@inmanta/web-console-core/Language/collection";

type InputType = EnvironmentSettings.InputInfo["type"];

const INPUT_TYPES: InputType[] = ["bool", "int", "positive_float", "enum", "dict", "str"];

/**
 * Checks whether the type of a setting definition has its own input. Other types get a text input.
 */
const isInputType = (type: string): type is InputType =>
  INPUT_TYPES.some((inputType) => inputType === type);

/**
 * Turns the environment settings and their definitions into input infos, grouped by category. The
 * handlers of an input info only change the draft values, through `setDraftValues`. A setting
 * without a saved or draft value falls back to its default.
 */
export class InputInfoCreator {
  constructor(
    private readonly setDraftValues: (draftValues: EnvironmentSettings.ValuesMap) => void
  ) {}

  create(
    settingsMap: EnvironmentSettings.ValuesMap,
    definitionMap: EnvironmentSettings.DefinitionMap,
    draftValues: EnvironmentSettings.ValuesMap
  ): EnvironmentSettings.SectionnedInputInfo {
    const inputInfos = Object.values(definitionMap).map((definition) => {
      const savedValue = settingsMap[definition.name] ?? definition.default;
      const draftValue = draftValues[definition.name] ?? definition.default;
      const setValue = (value: EnvironmentSettings.Value) =>
        this.setDraftValues({ ...draftValues, [definition.name]: value });

      // The definition's type decides the type of its values, which TypeScript can't follow here.
      return {
        ...definition,
        type: isInputType(definition.type) ? definition.type : "str",
        savedValue,
        value: draftValue,
        hasUnsavedChange: !isEqual(draftValue, savedValue),
        set: setValue,
        reset: () => setValue(definition.default),
        undo: () => setValue(savedValue),
      } as EnvironmentSettings.InputInfo;
    });

    return groupBy(inputInfos, "section");
  }
}
