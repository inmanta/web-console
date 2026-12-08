import React from "react";
import { TextInput } from "@patternfly/react-core";
import { EnvironmentSettings } from "@inmanta/web-console-core";
import { getSettingLabelId } from "../helpers";

interface Props {
  info: EnvironmentSettings.StrInputInfo;
  isInvalid: boolean;
  isDisabled: boolean;
}

/**
 * The text input of a text environment setting.
 *
 * @props {Props} props - The props of the component.
 *  @prop {StrInputInfo} info - The setting, with its draft value and handlers.
 *  @prop {boolean} isInvalid - Whether the draft value can't be saved.
 *  @prop {boolean} isDisabled - Whether the setting can't be edited.
 * @returns {React.FC<Props>} The text input.
 */
export const StringInput: React.FC<Props> = ({ info, isInvalid, isDisabled }) => (
  <TextInput
    value={info.value}
    onChange={(_event, value) => info.set(value)}
    aria-labelledby={getSettingLabelId(info.name)}
    type="text"
    validated={isInvalid ? "error" : "default"}
    isDisabled={isDisabled}
  />
);
