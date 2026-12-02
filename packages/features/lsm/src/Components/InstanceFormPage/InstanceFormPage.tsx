import React from "react";
import { UseQueryResult } from "@tanstack/react-query";
import { ServiceInstanceModel, ServiceModel, words } from "@inmanta/web-console-core";
import { CustomError } from "@inmanta/web-console-core/Queries/Helpers";
import { useGetServiceModel } from "@inmanta/web-console-core/Queries/Slices/Service";
import { useGetInstance } from "@inmanta/web-console-core/Queries/Slices/ServiceInstance";
import { Description } from "@inmanta/web-console-ui/Components/Description";
import { ErrorView } from "@inmanta/web-console-ui/Components/ErrorView";
import { LoadingView } from "@inmanta/web-console-ui/Components/LoadingView";
import { PageContainer } from "@inmanta/web-console-ui/Components/PageContainer";

interface FrameProps {
  pageTitle: string;
  ariaLabel: string;
  header?: string;
  queries: UseQueryResult<unknown, CustomError>[];
  children?: React.ReactNode;
}

/**
 * The page around an instance form: the failed state when a query failed, the form once every
 * query succeeded, the loading state until then.
 *
 * @props {FrameProps} props - The properties of the frame.
 * @prop {string} props.pageTitle - The title of the page.
 * @prop {string} props.ariaLabel - The prefix of the aria labels of the loading, failed and success states.
 * @prop {string} [props.header] - The description shown above the state.
 * @prop {UseQueryResult[]} props.queries - The queries the form needs.
 * @prop {React.ReactNode} [props.children] - The form, only given once every query succeeded.
 * @returns {React.FC<FrameProps>} The page with the state of the queries.
 */
const FormPageFrame: React.FC<FrameProps> = ({
  pageTitle,
  ariaLabel,
  header,
  queries,
  children,
}) => {
  const failedQuery = queries.find((query) => query.isError);

  return (
    <PageContainer pageTitle={pageTitle}>
      {header && <Description withSpace>{header}</Description>}
      {failedQuery ? (
        <ErrorView
          message={
            queries.map((query) => query.error?.message).find(Boolean) || words("error.unknown")
          }
          ariaLabel={`${ariaLabel}-Failed`}
          retry={failedQuery.refetch}
        />
      ) : children ? (
        <div aria-label={`${ariaLabel}-Success`}>{children}</div>
      ) : (
        <LoadingView ariaLabel={`${ariaLabel}-Loading`} />
      )}
    </PageContainer>
  );
};

interface ServiceFormPageProps {
  pageTitle: string;
  ariaLabel: string;
  serviceName: string;
  children: (serviceEntity: ServiceModel) => React.ReactNode;
}

/**
 * The page of a form that needs a service, e.g. to create an instance of it.
 * It loads the service and renders the form once it's there.
 *
 * @props {ServiceFormPageProps} props - The properties of the page.
 * @prop {string} props.pageTitle - The title of the page.
 * @prop {string} props.ariaLabel - The prefix of the aria labels of the loading, failed and success states.
 * @prop {string} props.serviceName - The name of the service to load.
 * @prop {function} props.children - Renders the form for the loaded service.
 * @returns {React.FC<ServiceFormPageProps>} The page with the form or the state of the query.
 */
export const ServiceFormPage: React.FC<ServiceFormPageProps> = ({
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

interface InstanceFormPageProps {
  pageTitle: string;
  ariaLabel: string;
  header: (identifier: string) => string;
  serviceName: string;
  instanceId: string;
  children: (serviceEntity: ServiceModel, instance: ServiceInstanceModel) => React.ReactNode;
}

/**
 * The page of a form that needs a service and one of its instances, e.g. to edit or duplicate
 * the instance. It loads both and renders the form once they're there.
 *
 * @props {InstanceFormPageProps} props - The properties of the page.
 * @prop {string} props.pageTitle - The title of the page.
 * @prop {string} props.ariaLabel - The prefix of the aria labels of the loading, failed and success states.
 * @prop {function} props.header - The description above the form, given the identity of the
 * instance once it's loaded, its id until then.
 * @prop {string} props.serviceName - The name of the service to load.
 * @prop {string} props.instanceId - The id of the instance to load.
 * @prop {function} props.children - Renders the form for the loaded service and instance.
 * @returns {React.FC<InstanceFormPageProps>} The page with the form or the state of the queries.
 */
export const InstanceFormPage: React.FC<InstanceFormPageProps> = ({
  pageTitle,
  ariaLabel,
  header,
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
      header={header(
        (isLoaded && serviceInstance.data.service_identity_attribute_value) || instanceId
      )}
      queries={[serviceModel, serviceInstance]}
    >
      {isLoaded && children(serviceModel.data, serviceInstance.data)}
    </FormPageFrame>
  );
};
