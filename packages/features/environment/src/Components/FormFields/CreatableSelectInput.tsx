import React, { useState } from "react";
import { FormGroup, FormHelperText, HelperText, HelperTextItem } from "@patternfly/react-core";
import { UseMutationResult } from "@tanstack/react-query";
import {
  CreateProjectParams,
  CreateProjectResponse,
} from "@inmanta/web-console-core/Queries/Slices/Project";
import { AppAlert } from "@inmanta/web-console-ui/Components/AppAlert";
import { SingleTextSelect } from "@inmanta/web-console-ui/Components/SingleTextSelect";

interface Props {
  label: string;
  value: string;
  options: string[];
  isRequired?: boolean;
  onCreate: UseMutationResult<CreateProjectResponse, Error, CreateProjectParams>;
  onSelect: (value: string) => void;
  errorMessage?: string;
}

/**
 * A select of an environment form that also creates the typed option. Creating an option selects
 * it, and a failed creation shows its error above the field and clears the selection.
 *
 * @props {Props} props - The component props
 * @prop {string} label - The label for the input
 * @prop {string} value - The value of the input
 * @prop {string[]} options - The options for the input
 * @prop {boolean} isRequired - Whether the input is required
 * @prop {UseMutationResult<CreateProjectResponse, Error, CreateProjectParams>} onCreate - The mutation that creates a new option
 * @prop {(value: string) => void} onSelect - The function to call when the input is selected
 * @prop {string} [errorMessage] - The error shown below the select.
 */
export const CreatableSelectInput: React.FC<Props> = ({
  label,
  value,
  options,
  isRequired,
  onCreate,
  onSelect,
  errorMessage,
}) => {
  const [submitError, setSubmitError] = useState("");
  const onCreateOption = (newValue: string) => {
    onCreate.mutate(
      { name: newValue },
      {
        onSuccess: (response) => onSelect(response.data.name),
        onError: (error) => {
          setSubmitError(error.message);
          onSelect("");
        },
      }
    );
  };
  const onCloseAlert = () => setSubmitError("");

  const errorView = submitError && (
    <AppAlert
      testId={`${label}-error-message`}
      isInline
      isPlain
      isLimitedWidth
      title={submitError}
      onClose={onCloseAlert}
    />
  );

  return (
    <>
      {errorView}
      <FormGroup fieldId={label} label={label} isRequired={isRequired}>
        <SingleTextSelect
          toggleAriaLabel={`${label}-select-toggle`}
          selected={value}
          setSelected={onSelect}
          hasCreation
          onCreate={onCreateOption}
          options={options.map((option) => {
            return {
              value: option,
              children: option,
              isSelected: option === value,
            };
          })}
        />
        {errorMessage && (
          <FormHelperText>
            <HelperText>
              <HelperTextItem variant="error">{errorMessage}</HelperTextItem>
            </HelperText>
          </FormHelperText>
        )}
      </FormGroup>
    </>
  );
};
