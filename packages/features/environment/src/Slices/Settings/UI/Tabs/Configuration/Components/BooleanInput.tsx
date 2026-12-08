import React from "react";
import { Switch } from "@patternfly/react-core";
import { EnvironmentSettings, words } from "@inmanta/web-console-core";
import { getSettingLabelId } from "../helpers";

interface Props {
  info: EnvironmentSettings.BooleanInputInfo;
  isDisabled: boolean;
}

/**
 * The switch of a boolean environment setting, with On or Off next to it.
 *
 * @props {Props} props - The props of the component.
 *  @prop {BooleanInputInfo} info - The setting, with its draft value and handlers.
 *  @prop {boolean} isDisabled - Whether the setting can't be edited.
 * @returns {React.FC<Props>} The switch.
 */
export const BooleanInput: React.FC<Props> = ({ info, isDisabled }) => (
  <Switch
    isDisabled={isDisabled}
    isChecked={info.value}
    onChange={(_event, value) => info.set(value)}
    aria-labelledby={getSettingLabelId(info.name)}
    label={info.value ? words("settings.configuration.on") : words("settings.configuration.off")}
  />
);
