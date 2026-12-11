import { EnvironmentSettings } from "@inmanta/web-console-core";
import { groupBy, isEqual } from "@inmanta/web-console-core/Language/collection";
import { getSavedValue } from "./helpers";

type InputType = EnvironmentSettings.InputInfo["type"];

const INPUT_TYPES: InputType[] = ["bool", "int", "positive_float", "enum", "dict", "str"];

const isInputType = (type: string): type is InputType =>
  INPUT_TYPES.some((inputType) => inputType === type);

/**
 * Turns the environment settings and their definitions into input infos, grouped by category. The
 * handlers of an input info only change the draft values, through `setDraftValues`, and the edit
 * errors of dict settings, through `setDictEditError`. A setting without a saved or draft value
 * falls back to its default.
 */
export class InputInfoCreator {
  constructor(
    private readonly setDraftValues: (draftValues: EnvironmentSettings.ValuesMap) => void,
    private readonly dictEditErrors: Record<string, EnvironmentSettings.DictEditError>,
    private readonly setDictEditError: (
      name: string,
      editError: EnvironmentSettings.DictEditError | null
    ) => void
  ) {}

  create(
    settingsMap: EnvironmentSettings.ValuesMap,
    definitionMap: EnvironmentSettings.DefinitionMap,
    draftValues: EnvironmentSettings.ValuesMap
  ): EnvironmentSettings.SectionnedInputInfo {
    const inputInfos = Object.values(definitionMap).map((definition) => {
      const savedValue = getSavedValue(settingsMap, definition);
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
        ...(definition.type === "dict" && {
          editError: this.dictEditErrors[definition.name] ?? null,
          setEditError: (editError: EnvironmentSettings.DictEditError | null) =>
            this.setDictEditError(definition.name, editError),
        }),
      } as EnvironmentSettings.InputInfo;
    });

    return groupBy(inputInfos, "section");
  }
}
