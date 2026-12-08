import React from "react";
import { InputGroup, InputGroupItem, InputGroupText, TextInput } from "@patternfly/react-core";
import { EnvironmentSettings } from "@inmanta/web-console-core";
import { preventNumberInputScroll } from "@inmanta/web-console-ui/Utils";
import { getSettingLabelId, getSettingUnitText } from "../helpers";

interface Props {
  info: EnvironmentSettings.IntInputInfo | EnvironmentSettings.PositiveFloatInputInfo;
  isInvalid: boolean;
  isDisabled: boolean;
}

/**
 * The number input of an integer or positive decimal environment setting, with its unit after it.
 *
 * @props {Props} props - The props of the component.
 *  @prop {IntInputInfo | PositiveFloatInputInfo} info - The setting, with its draft value and
 *    handlers.
 *  @prop {boolean} isInvalid - Whether the draft value can't be saved.
 *  @prop {boolean} isDisabled - Whether the setting can't be edited.
 * @returns {React.FC<Props>} The number input.
 */
export const NumberInput: React.FC<Props> = ({ info, isInvalid, isDisabled }) => {
  const unitText = getSettingUnitText(info.name);

  return (
    <InputGroup>
      <InputGroupItem isFill>
        <TextInput
          type="number"
          min={0}
          step={info.type === "positive_float" ? "any" : undefined}
          value={Number.isNaN(info.value) ? "" : String(info.value)}
          onChange={(_event, value) => info.set(value === "" ? NaN : Number(value))}
          onWheel={preventNumberInputScroll}
          aria-labelledby={getSettingLabelId(info.name)}
          validated={isInvalid ? "error" : "default"}
          isDisabled={isDisabled}
        />
      </InputGroupItem>
      {unitText !== null && <InputGroupText>{unitText}</InputGroupText>}
    </InputGroup>
  );
};
