import React from "react";
import {
  Button,
  FormGroup,
  FormHelperText,
  HelperText,
  HelperTextItem,
  TextInput,
  Tooltip,
} from "@patternfly/react-core";
import { HelpIcon } from "@patternfly/react-icons";

interface Props {
  label: string;
  isRequired?: boolean;
  value: string;
  onChange: (value: string) => void;
  tooltip?: string;

  /** Shown below the input, which is then marked as invalid. */
  errorMessage?: string;
}

/**
 * A labeled text input of an environment form, with an optional help tooltip next to the label
 * and an optional error below the input.
 *
 * @props {Props} props - The props of the component.
 *  @prop {string} label - The label of the field.
 *  @prop {boolean} [isRequired] - Whether the label marks the field as required.
 *  @prop {string} value - The value of the input.
 *  @prop {(value: string) => void} onChange - Called with the new value of the input.
 *  @prop {string} [tooltip] - The help text in the tooltip next to the label.
 *  @prop {string} [errorMessage] - The error shown below the input.
 * @returns {React.FC<Props>} The text field.
 */
export const TextField: React.FC<Props> = ({
  label,
  isRequired,
  value,
  onChange,
  tooltip,
  errorMessage,
}) => {
  return (
    <FormGroup
      fieldId={label}
      label={label}
      isRequired={isRequired}
      labelHelp={
        tooltip ? (
          <Tooltip content={tooltip}>
            <Button
              variant="plain"
              type="button"
              icon={<HelpIcon />}
              aria-label={`More info for ${label} field`}
              onClick={(e) => e.preventDefault()}
            />
          </Tooltip>
        ) : undefined
      }
    >
      <TextInput
        aria-label={`${label}-input`}
        value={value}
        validated={errorMessage ? "error" : "default"}
        onChange={(_event, value) => onChange(value)}
      />
      {errorMessage && (
        <FormHelperText>
          <HelperText>
            <HelperTextItem variant="error">{errorMessage}</HelperTextItem>
          </HelperText>
        </FormHelperText>
      )}
    </FormGroup>
  );
};
