import React from "react";
import { SelectOptionProps } from "@patternfly/react-core";
import { EnvironmentSettings } from "@inmanta/web-console-core";
import { SingleTextSelect } from "@inmanta/web-console-ui/Components/SingleTextSelect";

interface Props {
  info: EnvironmentSettings.EnumInputInfo;
  isDisabled: boolean;
}

/**
 * The select of an enum environment setting, with its allowed values as options.
 *
 * @props {Props} props - The props of the component.
 *  @prop {EnumInputInfo} info - The setting, with its draft value and handlers.
 *  @prop {boolean} isDisabled - Whether the setting can't be edited.
 * @returns {React.FC<Props>} The select.
 */
export const EnumInput: React.FC<Props> = ({ info, isDisabled }) => {
  const setSelected = (value: string | null) => (value !== null ? info.set(value) : undefined);
  const options: SelectOptionProps[] = info.allowed_values.map((option) => ({
    value: option,
    children: option,
  }));

  return (
    <SingleTextSelect
      isDisabled={isDisabled}
      selected={info.value}
      setSelected={setSelected}
      options={options}
      toggleAriaLabel={`EnumInput-${info.name}`}
    />
  );
};
