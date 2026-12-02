import React, { useContext, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import {
  EntityAnnotations,
  Field,
  InstanceAttributeModel,
  ServiceInstanceModel,
  ServiceModel,
} from "@inmanta/web-console-core";
import { DependencyContext } from "@inmanta/web-console-core/Dependency";
import { useAppAlert } from "@inmanta/web-console-core/Dependency/AppAlertContext";
import { FieldCreator, isAttributeValidationFailure } from "@inmanta/web-console-core/FormState";
import { CustomError } from "@inmanta/web-console-core/Queries/Helpers";

/**
 * The `onSubmit` of `ServiceInstanceForm`.
 */
type FormSubmit = (
  attributes: InstanceAttributeModel,
  setIsDirty: (value: boolean) => void,
  initialState?: string
) => void;

interface Params {
  serviceEntity: ServiceModel;
  fieldCreator: FieldCreator;
  failedTitle: string;
  instance?: ServiceInstanceModel;
}

interface InstanceForm {
  formProps: {
    service_entity: string;
    fields: Field[];
    onCancel: () => void;
    isSubmitDisabled: boolean;
    isDirty: boolean;
    setIsDirty: React.Dispatch<React.SetStateAction<boolean>>;
    identifyingAttributeName?: string;
    entityAnnotations?: EntityAnnotations;
  };
  onError: (error: CustomError) => void;
  redirectToInstance: (instance: ServiceInstanceModel) => void;
  handleSubmit: (
    submit: (attributes: InstanceAttributeModel, initialState?: string) => void
  ) => FormSubmit;
}

/**
 * The state and handlers the create, edit and duplicate instance forms share. A form only adds
 * its mutation: it passes `onError` and `redirectToInstance` to the mutation, and its submit
 * to `handleSubmit`.
 *
 * @param {Params} params - The parameters of the form.
 * @param {ServiceModel} params.serviceEntity - The service the form is for.
 * @param {FieldCreator} params.fieldCreator - Creates the fields of the form from the service.
 * @param {string} params.failedTitle - The title of the toast when the submit fails.
 * @param {ServiceInstanceModel} [params.instance] - The instance that is edited or duplicated.
 * Cancel goes back to its details page; without it, cancel goes to the service inventory.
 *
 * @returns {InstanceForm} The shared form state and handlers.
 * @returns {object} returns.formProps - The props every instance form passes to `ServiceInstanceForm`.
 * @returns {function} returns.onError - Marks the form dirty again and shows a toast, unless the error is an attribute validation failure (the form shows those).
 * @returns {function} returns.redirectToInstance - Opens the details page of an instance.
 * @returns {function} returns.handleSubmit - Turns a submit into the form's `onSubmit`, which clears the dirty state first.
 */
export const useInstanceForm = ({
  serviceEntity,
  fieldCreator,
  failedTitle,
  instance,
}: Params): InstanceForm => {
  const { environmentHandler, routeManager } = useContext(DependencyContext);
  const { notifyError } = useAppAlert();
  const navigate = useNavigate();
  const { search } = useLocation();
  const [isDirty, setIsDirty] = useState(false);
  const isHalted = environmentHandler.useIsHalted();

  const getInstanceUrl = ({ service_identity_attribute_value, id }: ServiceInstanceModel) =>
    `${routeManager.getUrl("InstanceDetails", {
      service: serviceEntity.name,
      instance: service_identity_attribute_value || id,
      instanceId: id,
    })}${search}`;

  const cancelUrl = instance
    ? getInstanceUrl(instance)
    : `${routeManager.getUrl("Inventory", { service: serviceEntity.name })}${search}`;

  const onError = (error: CustomError) => {
    setIsDirty(true);

    if (!isAttributeValidationFailure(error)) {
      notifyError({ title: failedTitle, message: error.message });
    }
  };

  const handleSubmit =
    (submit: (attributes: InstanceAttributeModel, initialState?: string) => void): FormSubmit =>
    (attributes, setFormDirty, initialState) => {
      // Clear the dirty state before the redirect on success: setState doesn't apply immediately,
      // so clearing it on redirect would still trigger the leave prompt of ServiceInstanceForm.
      setFormDirty(false);
      submit(attributes, initialState);
    };

  return {
    formProps: {
      service_entity: serviceEntity.name,
      fields: fieldCreator.create(serviceEntity),
      onCancel: () => navigate(cancelUrl),
      isSubmitDisabled: isHalted,
      isDirty,
      setIsDirty,
      identifyingAttributeName: serviceEntity.service_identity,
      entityAnnotations: serviceEntity.entity_annotations,
    },
    onError,
    redirectToInstance: (target) => navigate(getInstanceUrl(target)),
    handleSubmit,
  };
};
