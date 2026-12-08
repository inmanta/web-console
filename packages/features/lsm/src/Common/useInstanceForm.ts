import React, { useCallback, useContext, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import {
  InstanceAttributeModel,
  ServiceInstanceModel,
  ServiceModel,
} from "@inmanta/web-console-core";
import { DependencyContext } from "@inmanta/web-console-core/Dependency";
import { useAppAlert } from "@inmanta/web-console-core/Dependency/AppAlertContext";
import { FieldCreator, isAttributeValidationFailure } from "@inmanta/web-console-core/FormState";
import { CustomError } from "@inmanta/web-console-core/Queries/Helpers";
import { ServiceInstanceForm } from "@inmanta/web-console-feature-lsm/Components/ServiceInstanceForm";

type FormProps = React.ComponentProps<typeof ServiceInstanceForm>;

interface Params {
  /** The service the form is for. */
  serviceEntity: ServiceModel;

  /** Creates the fields of the form from the service. */
  fieldCreator: FieldCreator;

  /** The title of the toast when the submit fails. */
  failedTitle: string;

  /**
   * The instance that is edited or duplicated. Cancel goes back to its details page; without it,
   * cancel goes to the service inventory.
   */
  instance?: ServiceInstanceModel;
}

interface InstanceForm {
  /** The props every instance form passes to `ServiceInstanceForm`. */
  formProps: Pick<
    FormProps,
    | "service_entity"
    | "fields"
    | "onCancel"
    | "isSubmitDisabled"
    | "isDirty"
    | "setIsDirty"
    | "identifyingAttributeName"
    | "entityAnnotations"
  >;

  /**
   * Marks the form dirty again and shows a toast, unless the error is an attribute validation
   * failure (the form shows those).
   */
  onError: (error: CustomError) => void;

  /** Opens the details page of an instance. */
  redirectToInstance: (instance: ServiceInstanceModel) => void;

  /** Turns a submit into the form's `onSubmit`, which clears the dirty state first. */
  handleSubmit: (
    submit: (attributes: InstanceAttributeModel, initialState?: string) => void
  ) => FormProps["onSubmit"];
}

/**
 * The state and handlers the create, edit and duplicate instance forms share. A form only adds
 * its mutation: it passes `onError` and `redirectToInstance` to the mutation, and its submit
 * to `handleSubmit`.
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
      instanceDisplayName: service_identity_attribute_value || id,
      instanceId: id,
    })}${search}`;

  const cancelUrl = instance
    ? getInstanceUrl(instance)
    : `${routeManager.getUrl("Inventory", { service: serviceEntity.name })}${search}`;

  const onCancel = useCallback(() => navigate(cancelUrl), [navigate, cancelUrl]);

  const onError = (error: CustomError) => {
    setIsDirty(true);

    if (!isAttributeValidationFailure(error)) {
      notifyError({ title: failedTitle, message: error.message });
    }
  };

  const handleSubmit =
    (
      submit: (attributes: InstanceAttributeModel, initialState?: string) => void
    ): FormProps["onSubmit"] =>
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
      onCancel,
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
