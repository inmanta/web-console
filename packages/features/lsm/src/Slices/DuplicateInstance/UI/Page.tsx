import React from "react";
import { words } from "@inmanta/web-console-core";
import { useRouteParams } from "@inmanta/web-console-core/Routing";
import { InstanceFormPage } from "@inmanta/web-console-feature-lsm/Components/FormPage";
import { DuplicateForm } from "./DuplicateForm";

/**
 * Page component for duplicating an instance
 *
 * @returns {React.FC} A React functional component that renders the duplicate instance page.
 */
export const Page: React.FC = () => {
  const { service: serviceName, instanceId } = useRouteParams<"DuplicateInstance">();

  return (
    <InstanceFormPage
      pageTitle={words("inventory.duplicateInstance.title")}
      getHeader={words("inventory.duplicateInstance.header")}
      ariaLabel="DuplicateInstance"
      serviceName={serviceName}
      instanceId={instanceId}
    >
      {(service, instance) => <DuplicateForm service={service} instance={instance} />}
    </InstanceFormPage>
  );
};
