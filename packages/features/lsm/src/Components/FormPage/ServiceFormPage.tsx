import React from "react";
import { ServiceModel } from "@inmanta/web-console-core";
import { useGetServiceModel } from "@inmanta/web-console-core/Queries/Slices/Service";
import { FormPageFrame } from "./FormPageFrame";

interface Props {
  pageTitle: string;
  ariaLabel: string;
  serviceName: string;
  children: (serviceEntity: ServiceModel) => React.ReactNode;
}

/**
 * The page of a form that needs a service, e.g. to create an instance of it.
 * It loads the service and renders the form once it's there.
 *
 * @props {Props} props - The properties of the page.
 * @prop {string} props.pageTitle - The title of the page.
 * @prop {string} props.ariaLabel - The prefix of the aria labels of the loading, failed and success states.
 * @prop {string} props.serviceName - The name of the service to load.
 * @prop {function} props.children - Renders the form for the loaded service.
 * @returns {React.FC<Props>} The page with the form or the state of the query.
 */
export const ServiceFormPage: React.FC<Props> = ({
  pageTitle,
  ariaLabel,
  serviceName,
  children,
}) => {
  const serviceModel = useGetServiceModel(serviceName).useContinuous();

  return (
    <FormPageFrame pageTitle={pageTitle} ariaLabel={ariaLabel} queries={[serviceModel]}>
      {serviceModel.isSuccess && children(serviceModel.data)}
    </FormPageFrame>
  );
};
