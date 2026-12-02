import React, { useContext, useState } from "react";
import { PageSize, ServiceInstanceParams } from "@inmanta/web-console-core";
import { initialCurrentPage } from "@inmanta/web-console-core/Common/UrlState/useUrlStateWithCurrentPage";
import { useDebounce } from "@inmanta/web-console-core/Common/useDebounce";
import { DependencyContext } from "@inmanta/web-console-core/Dependency";
import { AutoCompleteInput } from "./AutoCompleteInput";

interface Props {
  serviceName: string;
  serviceTitle: string;
  attributeName: string;
  attributeValue: string | string[] | null;
  description?: string | null;
  isOptional: boolean;
  isDisabled: boolean;
  handleInputChange: (value) => void;
  alreadySelected: string[] | null;
  multi?: boolean;
  validationError?: string;
}

/**
 * A React component that provides an autocomplete input field for inter service relations.
 *
 * @props {object} props - The properties passed to the component.
 * @prop {string} serviceName - The name of the service.
 * @prop {string} serviceTitle - The `web_title` of the service, or its name when it has none.
 * @prop {string} attributeName - The name of the attribute.
 * @prop {string | string[] | null} attributeValue - The value of the attribute.
 * @prop {string | null} description - The description of the attribute.
 * @prop {boolean} isOptional - Whether the attribute is optional.
 * @prop {boolean} isDisabled - Whether the input field should be disabled.
 * @prop {(value): void;} handleInputChange - The function to handle input changes.
 * @prop {string[]} alreadySelected - The already selected options.
 * @prop {boolean} multi - Whether multiple options can be selected.
 * @prop {string} validationError - A validation error of the last submit, shown below the input.
 *
 * @returns {React.FC<Props> | null} The rendered autocomplete input field or null if the data is not yet available or fetching failed.
 */
export const AutoCompleteInputProvider: React.FC<Props> = ({
  serviceName,
  serviceTitle,
  attributeName,
  attributeValue,
  description,
  isOptional,
  isDisabled,
  handleInputChange,
  alreadySelected,
  multi,
  validationError,
  ...props
}) => {
  const [searchText, setSearchText] = useState("");
  const debouncedSearch = useDebounce(searchText, 500);
  const filter: ServiceInstanceParams.Filter = debouncedSearch
    ? { id_or_service_identity: [debouncedSearch] }
    : {};
  const { formFieldData } = useContext(DependencyContext);
  const { data, isLoading, isSuccess } = formFieldData.useInstances(serviceName, {
    filter,
    pageSize: PageSize.from("250"),
    currentPage: initialCurrentPage,
  });

  const onSearchTextChanged = (value: string) => {
    setSearchText(value);
  };

  if (isLoading) {
    return (
      <AutoCompleteInput
        options={[]}
        selected={attributeValue}
        serviceTitle={serviceTitle}
        attributeName={attributeName}
        isOptional={isOptional}
        shouldBeDisabled={isDisabled}
        description={description}
        handleInputChange={handleInputChange}
        onSearchTextChanged={onSearchTextChanged}
        multi={multi}
        validationError={validationError}
        {...props}
      />
    );
  }

  if (isSuccess) {
    const options = data.data.map(({ id, service_identity_attribute_value }) => {
      const displayName = service_identity_attribute_value ? service_identity_attribute_value : id;

      const isSelected = alreadySelected !== null && alreadySelected.includes(id); //it can be that the value for inter-service relation is set to null

      return {
        displayName,
        value: id,
        isSelected,
      };
    });

    return (
      <AutoCompleteInput
        options={options}
        attributeName={attributeName}
        serviceTitle={serviceTitle}
        selected={attributeValue}
        isOptional={isOptional}
        shouldBeDisabled={isDisabled}
        description={description}
        handleInputChange={handleInputChange}
        onSearchTextChanged={onSearchTextChanged}
        multi={multi}
        validationError={validationError}
        {...props}
      />
    );
  }

  return null;
};
