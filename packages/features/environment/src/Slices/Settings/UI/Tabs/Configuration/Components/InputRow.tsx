import React from "react";
import { EnvironmentSettings } from "@inmanta/web-console-core";
import { getSettingValidationError } from "../helpers";
import { BooleanInput } from "./BooleanInput";
import { DictInput } from "./DictInput";
import { EnumInput } from "./EnumInput";
import { NumberInput } from "./NumberInput";
import { Row } from "./Row";
import { StringInput } from "./StringInput";

interface Props {
  info: EnvironmentSettings.InputInfo;
  isDisabled: boolean;
}

/**
 * The row of an environment setting with the input that fits its type. Only a setting with an
 * unsaved change shows its validation error.
 *
 * @props {Props} props - The props of the component.
 *  @prop {InputInfo} info - The setting, with its draft value and handlers.
 *  @prop {boolean} isDisabled - Whether the setting can't be edited, because it is protected or
 *    the unsaved changes are being saved.
 * @returns {React.FC<Props>} The setting row.
 */
export const InputRow: React.FC<Props> = ({ info, isDisabled }) => {
  const validationError = info.hasUnsavedChange ? getSettingValidationError(info) : null;
  const isInvalid = validationError !== null;

  return (
    <Row info={info} validationError={validationError} isDisabled={isDisabled}>
      {renderInput(info, isInvalid, isDisabled)}
    </Row>
  );
};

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
