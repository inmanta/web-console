import React, { useEffect, useState } from "react";
import { DictField, EnvironmentSettings, words } from "@inmanta/web-console-core";
import { DictFieldInput } from "@inmanta/web-console-ui/Components/FieldInputs/DictFieldInput";
import { isSettingDict } from "../helpers";

interface Props {
  info: EnvironmentSettings.DictInputInfo;
  isDisabled: boolean;
}

/**
 * The JSON editor of a dict environment setting. Every edit that parses to an object of text,
 * number or true/false values becomes the draft value; other JSON shows an error and leaves the
 * draft as it was.
 *
 * @props {Props} props - The props of the component.
 *  @prop {DictInputInfo} info - The setting, with its draft value and handlers.
 *  @prop {boolean} isDisabled - Whether the setting can't be edited.
 * @returns {React.FC<Props>} The JSON editor.
 */
export const DictInput: React.FC<Props> = ({ info, isDisabled }) => {
  const [hasDisallowedDictValues, setHasDisallowedDictValues] = useState(false);

  // Undo, Reset to default and Discard replace the editor content, so the error no longer applies.
  useEffect(() => {
    setHasDisallowedDictValues(false);
  }, [info.value]);
  const field: DictField = {
    kind: "Dict",
    name: info.name,
    isOptional: false,
    isDisabled,
    defaultValue: info.default,
    type: info.type,
  };

  const setDraftValue = (value: Record<string, unknown> | null) => {
    const isValid = value !== null && isSettingDict(value);

    setHasDisallowedDictValues(!isValid);

    if (isValid) {
      info.set(value);
    }
  };

  return (
    <DictFieldInput
      field={field}
      label={null}
      value={info.value}
      onChange={setDraftValue}
      readOnly={isDisabled}
      validationError={
        hasDisallowedDictValues ? words("settings.configuration.error.dictValues") : undefined
      }
    />
  );
};
