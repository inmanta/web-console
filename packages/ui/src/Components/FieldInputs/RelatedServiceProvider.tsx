import React, { useContext } from "react";
import { Button } from "@patternfly/react-core";
import { resolveEntityAnnotations, words } from "@inmanta/web-console-core";
import { DependencyContext } from "@inmanta/web-console-core/Dependency";
import { AppAlert } from "../AppAlert";
import { AutoCompleteInputProvider } from "./AutoCompleteInputProvider";

interface Props {
  serviceName: string;
  attributeName: string;
  attributeValue: string | string[] | null;
  description?: string | null;
  isOptional: boolean;
  isDisabled: boolean;
  handleInputChange: (value) => void;
  alreadySelected: string[];
  multi?: boolean;
  validationError?: string;
}

/**
 * A React component that provides related services for the inter-service relation input.
 *
 * @props {object} props - The properties passed to the component.
 * @prop {string} serviceName - The name of the service.
 * @prop {string} attributeName - The name of the attribute.
 * @prop {string | string[] | null} attributeValue - The value of the attribute.
 * @prop {string | null} description - The description of the attribute.
 * @prop {boolean} isOptional - Whether the attribute is optional.
 * @prop {(value): void} handleInputChange - The function to handle input changes.
 * @prop {string[]} alreadySelected - The already selected options.
 * @prop {boolean} multi - Whether multiple options can be selected.
 * @prop {string} validationError - A validation error of the last submit, shown below the input.
 *
 * @returns {React.FC<Props>| null} The rendered input with fetched related services, null if the data is not yet available or Alert if the fetching failed.
 */
export const RelatedServiceProvider: React.FC<Props> = ({
  serviceName,
  attributeName,
  attributeValue,
  description,
  isOptional,
  isDisabled,
  handleInputChange,
  alreadySelected,
  multi,
  validationError,
}) => {
  const { formFieldData } = useContext(DependencyContext);
  const { data, isError, error, isSuccess, refetch } = formFieldData.useServiceModel(serviceName);

  if (isError) {
    return (
      <AppAlert title={words("inventory.service.failed")} message={error?.message} isInline>
        <Button variant="link" isInline onClick={() => refetch()}>
          {words("retry")}
        </Button>
      </AppAlert>
    );
  }

  if (isSuccess) {
    return (
      <AutoCompleteInputProvider
        alreadySelected={alreadySelected}
        attributeName={attributeName}
        attributeValue={attributeValue}
        isOptional={isOptional}
        description={description}
        handleInputChange={handleInputChange}
        isDisabled={isDisabled}
        serviceName={serviceName}
        serviceTitle={resolveEntityAnnotations(data).web_title}
        multi={multi}
        validationError={validationError}
      />
    );
  }

  return null;
};
