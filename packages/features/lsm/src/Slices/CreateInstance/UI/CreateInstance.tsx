import React from "react";
import { ServiceModel, resolveEntityAnnotations, words } from "@inmanta/web-console-core";
import { CreateModifierHandler, FieldCreator } from "@inmanta/web-console-core/FormState";
import { usePostInstance } from "@inmanta/web-console-core/Queries/Slices/ServiceInstance";
import { useInstanceForm } from "@inmanta/web-console-feature-lsm/Common/useInstanceForm";
import { ServiceInstanceForm } from "@inmanta/web-console-feature-lsm/Components/ServiceInstanceForm";
import { Description } from "@inmanta/web-console-ui/Components/Description";

interface Props {
  serviceEntity: ServiceModel;
}

/**
 * `CreateInstance` is a React functional component responsible for rendering a form
 * to create a new instance of a given service entity. It handles form submission,
 * error handling, and redirection upon successful creation.
 *
 * @component
 * @props {Props} props - The props for the component.
 * @prop {ServiceModel} props.serviceEntity - The service entity for which an instance is being created.
 *
 * @returns {React.FC<Props>} A React functional component.
 */
export const CreateInstance: React.FC<Props> = ({ serviceEntity }) => {
  const { formProps, onError, redirectToInstance, handleSubmit } = useInstanceForm({
    serviceEntity,
    fieldCreator: new FieldCreator(new CreateModifierHandler()),
    failedTitle: words("inventory.addInstance.failed"),
  });

  const { mutate, error } = usePostInstance(serviceEntity.name, {
    onError,
    onSuccess: ({ data }) => redirectToInstance(data),
  });

  const onSubmit = handleSubmit((attributes, initialState) =>
    mutate({ fields: formProps.fields, attributes, initial_state: initialState })
  );

  return (
    <>
      <Description withSpace>
        {words("inventory.addInstance.title")(resolveEntityAnnotations(serviceEntity).web_title)}
      </Description>
      <ServiceInstanceForm
        {...formProps}
        onSubmit={onSubmit}
        initialStates={serviceEntity.lifecycle.alternative_initial_states}
        submitError={error}
      />
    </>
  );
};
