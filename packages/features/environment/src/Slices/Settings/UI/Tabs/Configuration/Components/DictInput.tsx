import React from "react";
import { DictField, EnvironmentSettings, words } from "@inmanta/web-console-core";
import { DictFieldInput } from "@inmanta/web-console-ui/Components/FieldInputs/DictFieldInput";
import { isSettingDict } from "../helpers";

interface Props {
  info: EnvironmentSettings.DictInputInfo;
  isDisabled: boolean;
}

/**
 * The JSON editor of a dict environment setting. Every edit that parses to an object of text,
 * number or true/false values becomes the draft value; other text sets the setting's edit error,
 * which keeps the draft from being saved.
 *
 * @props {Props} props - The props of the component.
 *  @prop {DictInputInfo} info - The setting, with its draft value and handlers.
 *  @prop {boolean} isDisabled - Whether the setting can't be edited.
 * @returns {React.FC<Props>} The JSON editor.
 */
export const DictInput: React.FC<Props> = ({ info, isDisabled }) => {
  const field: DictField = {
    kind: "Dict",
    name: info.name,
    isOptional: false,
    isDisabled,
    defaultValue: info.default,
    type: info.type,
  };

  const setDraftValue = (value: Record<string, unknown> | null) => {
    if (value === null || !isSettingDict(value)) {
      info.setEditError("disallowedValues");

      return;
    }

    info.setEditError(null);
    info.set(value);
  };

  return (
    <DictFieldInput
      field={field}
      label={null}
      value={info.value}
      onChange={setDraftValue}
      onIsInvalidJsonChange={(isInvalidJson) =>
        info.setEditError(isInvalidJson ? "invalidJson" : null)
      }
      readOnly={isDisabled}
      validationError={
        info.editError === "disallowedValues"
          ? words("settings.configuration.error.dictValues")
          : undefined
      }
    />
  );
};
