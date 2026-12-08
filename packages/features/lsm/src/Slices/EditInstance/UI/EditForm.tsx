import React from "react";
import { ServiceInstanceModel, ServiceModel, words } from "@inmanta/web-console-core";
import { AttributeInputConverterImpl } from "@inmanta/web-console-core/Common";
import { EditModifierHandler, FieldCreator } from "@inmanta/web-console-core/FormState";
import {
  usePatchAttributes,
  usePutAttributes,
} from "@inmanta/web-console-core/Queries/Slices/ServiceInstance";
import { useInstanceForm } from "@inmanta/web-console-feature-lsm/Common/useInstanceForm";
import { ServiceInstanceForm } from "@inmanta/web-console-feature-lsm/Components/ServiceInstanceForm";

interface Props {
  serviceEntity: ServiceModel;
  instance: ServiceInstanceModel;
}

/**
 * EditForm component allows users to edit the attributes of a service instance.
 * It provides a form with fields based on the service entity and handles form submission.
 *
 * When `strict_modifier_enforcement` is true, the form submits via
 * PUT /api/v1/service_inventory with `ignore_read_only_attributes=true`.
 * Otherwise it submits via PATCH /lsm/v1/service_inventory (diff only).
 *
 * @props {Props} props - The properties for the EditForm component.
 * @prop {ServiceModel} props.serviceEntity - The service entity model containing the service details.
 * @prop {ServiceInstanceModel} props.instance - The service instance model containing the instance details.
 *
 * @returns {React.FC<Props>} A React functional component that renders the edit form.
 */
export const EditForm: React.FC<Props> = ({ serviceEntity, instance }) => {
  const { formProps, onError, redirectToInstance, handleSubmit } = useInstanceForm({
    serviceEntity,
    instance,
    fieldCreator: new FieldCreator(new EditModifierHandler(), true),
    failedTitle: words("inventory.editInstance.failed"),
  });

  const currentAttributes = new AttributeInputConverterImpl().getCurrentAttributes(instance);

  const isStrictEnforcement = serviceEntity.strict_modifier_enforcement ?? false;

  // "v2" form behavior: form state is initialised with all original attributes so that
  // read-only fields are visible (but disabled), matching the PUT full-attribute payload.
  const formApiVersion = isStrictEnforcement ? "v2" : "v1";

  const mutationOptions = { onError, onSuccess: () => redirectToInstance(instance) };

  // Both hooks are always called (React rules of hooks). Only the relevant mutate is used.
  const patch = usePatchAttributes(
    serviceEntity.name,
    instance.id,
    Number(instance.version),
    mutationOptions
  );

  const put = usePutAttributes(
    serviceEntity.name,
    instance.id,
    Number(instance.version),
    mutationOptions
  );

  const onSubmit = handleSubmit((updatedAttributes) => {
    if (isStrictEnforcement) {
      put.mutate({ fields: formProps.fields, updatedAttributes });
    } else {
      patch.mutate({ fields: formProps.fields, currentAttributes, updatedAttributes });
    }
  });

  return (
    <ServiceInstanceForm
      {...formProps}
      isEdit={true}
      onSubmit={onSubmit}
      originalAttributes={currentAttributes ?? undefined}
      apiVersion={formApiVersion}
      instanceId={instance.id}
      submitError={isStrictEnforcement ? put.error : patch.error}
    />
  );
};
