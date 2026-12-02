import React from "react";
import { ServiceInstanceModel, ServiceModel, words } from "@inmanta/web-console-core";
import { AttributeInputConverterImpl } from "@inmanta/web-console-core/Common";
import { CreateModifierHandler, FieldCreator } from "@inmanta/web-console-core/FormState";
import { usePostInstance } from "@inmanta/web-console-core/Queries/Slices/ServiceInstance";
import { useInstanceForm } from "@inmanta/web-console-feature-lsm/Common/useInstanceForm";
import { ServiceInstanceForm } from "@inmanta/web-console-feature-lsm/Components/ServiceInstanceForm";

interface Props {
  serviceEntity: ServiceModel;
  instance: ServiceInstanceModel;
}

/**
 * DuplicateForm component is responsible for rendering a form to duplicate a service instance.
 * It handles form submission, validation, and redirection upon success or failure.
 *
 * @props {Props} props - The properties object.
 * @prop {ServiceModel} props.serviceEntity - The service entity model.
 * @prop {ServiceInstanceModel} props.instance - The service instance model.
 *
 * @returns {React.FC<Props>} - The DuplicateForm component.
 */
export const DuplicateForm: React.FC<Props> = ({ serviceEntity, instance }) => {
  const { formProps, onError, redirectToInstance, handleSubmit } = useInstanceForm({
    serviceEntity,
    instance,
    fieldCreator: new FieldCreator(new CreateModifierHandler()),
    failedTitle: words("inventory.addInstance.failed"),
  });

  const currentAttributes = new AttributeInputConverterImpl().getCurrentAttributes(instance);

  const { mutate, error } = usePostInstance(serviceEntity.name, {
    onError,
    onSuccess: ({ data }) => redirectToInstance(data),
  });

  const onSubmit = handleSubmit((attributes, initialState) =>
    mutate({ fields: formProps.fields, attributes, initial_state: initialState })
  );

  return (
    <ServiceInstanceForm
      {...formProps}
      onSubmit={onSubmit}
      originalAttributes={currentAttributes ?? undefined}
      initialStates={serviceEntity.lifecycle.alternative_initial_states}
      submitError={error}
    />
  );
};
