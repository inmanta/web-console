import React from "react";
import { ServiceInstanceModel, ServiceModel } from "@inmanta/web-console-core";
import { useGetServiceModel } from "@inmanta/web-console-core/Queries/Slices/Service";
import { useGetInstance } from "@inmanta/web-console-core/Queries/Slices/ServiceInstance";
import { FormPageFrame } from "./FormPageFrame";

interface Props {
  pageTitle: string;
  ariaLabel: string;
  getHeader: (identifier: string) => string;
  serviceName: string;
  instanceId: string;
  children: (serviceEntity: ServiceModel, instance: ServiceInstanceModel) => React.ReactNode;
}

/**
 * The page of a form that needs a service and one of its instances, e.g. to edit or duplicate
 * the instance. It loads both and renders the form once they're there.
 *
 * @props {Props} props - The properties of the page.
 * @prop {string} props.pageTitle - The title of the page.
 * @prop {string} props.ariaLabel - The prefix of the aria labels of the loading, failed and success states.
 * @prop {function} props.getHeader - Returns the description above the form, given the identity
 * of the instance once it's loaded, its id until then.
 * @prop {string} props.serviceName - The name of the service to load.
 * @prop {string} props.instanceId - The id of the instance to load.
 * @prop {function} props.children - Renders the form for the loaded service and instance.
 * @returns {React.FC<Props>} The page with the form or the state of the queries.
 */
export const InstanceFormPage: React.FC<Props> = ({
  pageTitle,
  ariaLabel,
  getHeader,
  serviceName,
  instanceId,
  children,
}) => {
  const serviceModel = useGetServiceModel(serviceName).useContinuous();
  const serviceInstance = useGetInstance(serviceName, instanceId).useContinuous();
  const isLoaded = serviceModel.isSuccess && serviceInstance.isSuccess;

  return (
    <FormPageFrame
      pageTitle={pageTitle}
      ariaLabel={ariaLabel}
      header={getHeader(
        (isLoaded && serviceInstance.data.service_identity_attribute_value) || instanceId
      )}
      queries={[serviceModel, serviceInstance]}
    >
      {isLoaded && children(serviceModel.data, serviceInstance.data)}
    </FormPageFrame>
  );
};
