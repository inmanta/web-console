import React from "react";
import { ServiceModel, words } from "@inmanta/web-console-core";
import { useGetInstance } from "@inmanta/web-console-core/Queries/Slices/ServiceInstance";
import { useRouteParams } from "@inmanta/web-console-core/Routing";
import { ServiceProvider } from "@inmanta/web-console-feature-lsm/Components/ServiceProvider";
import { Description } from "@inmanta/web-console-ui/Components/Description";
import { PageContainer } from "@inmanta/web-console-ui/Components/PageContainer";
import { Events } from "./Events";

const Wrapper: React.FC<React.PropsWithChildren<unknown>> = ({ children, ...props }) => (
  <PageContainer
    {...props}
    pageTitle={words("events.title")}
    style={{ display: "flex", flexDirection: "column" }}
  >
    {children}
  </PageContainer>
);

/**
 * Wrapped component that fetches and displays event details for a specific service instance.
 *
 * @prop  {ServiceModel} service - The service model containing details about the service.
 *
 * @returns {React.FC<Props>} - A React component that wraps the event details in a page container.
 */
const Wrapped: React.FC<{ service: ServiceModel }> = ({ service }) => {
  const { instanceId } = useRouteParams<"Events">();
  const { data } = useGetInstance(service.name, instanceId).useOneTime();
  const id = data?.service_identity_attribute_value || instanceId;

  return (
    <Wrapper>
      <Description withSpace>{words("events.caption")(id)}</Description>
      <Events service={service} instanceId={instanceId} />
    </Wrapper>
  );
};

export const Page: React.FC = () => {
  const { service: serviceName } = useRouteParams<"Events">();

  return <ServiceProvider serviceName={serviceName} Wrapper={Wrapper} Dependant={Wrapped} />;
};
