import React from "react";
import { EnvironmentSettings } from "@inmanta/web-console-core";
import { getSettingHint, getSettingValidationError, getSettingWarning } from "../helpers";
import { BooleanInput } from "./BooleanInput";
import { DictInput } from "./DictInput";
import { EnumInput } from "./EnumInput";
import { NumberInput } from "./NumberInput";
import { Row } from "./Row";
import { StringInput } from "./StringInput";

interface Props {
  info: EnvironmentSettings.InputInfo;
  draftValues: EnvironmentSettings.ValuesMap;
  isDisabled: boolean;
}

/**
 * The row of an environment setting with the input that fits its type, and the hint and warning of
 * its draft value. Only a setting with an unsaved change shows its validation error.
 *
 * @props {Props} props - The props of the component.
 *  @prop {InputInfo} info - The setting, with its draft value and handlers.
 *  @prop {ValuesMap} draftValues - The draft value of every setting, which some settings are
 *    validated against.
 *  @prop {boolean} isDisabled - Whether the setting can't be edited, because it is protected or
 *    the unsaved changes are being saved.
 * @returns {React.FC<Props>} The setting row.
 */
export const InputRow: React.FC<Props> = ({ info, draftValues, isDisabled }) => {
  const validationError = info.hasUnsavedChange
    ? getSettingValidationError(info, draftValues)
    : null;
  const isInvalid = validationError !== null;

  return (
    <Row
      info={info}
      validationError={validationError}
      hint={getSettingHint(info)}
      warning={getSettingWarning(info, draftValues)}
      isDisabled={isDisabled}
    >
      {renderInput(info, isInvalid, isDisabled)}
    </Row>
  );
};

/**
 * Renders the input that fits the type of an environment setting.
 */
const renderInput = (
  info: EnvironmentSettings.InputInfo,
  isInvalid: boolean,
  isDisabled: boolean
): React.ReactNode => {
  switch (info.type) {
    case "bool":
      return <BooleanInput info={info} isDisabled={isDisabled} />;
    case "int":
    case "positive_float":
      return <NumberInput info={info} isInvalid={isInvalid} isDisabled={isDisabled} />;
    case "enum":
      return <EnumInput info={info} isDisabled={isDisabled} />;
    case "dict":
      return <DictInput info={info} isDisabled={isDisabled} />;
    case "str":
      return <StringInput info={info} isInvalid={isInvalid} isDisabled={isDisabled} />;
  }
};
