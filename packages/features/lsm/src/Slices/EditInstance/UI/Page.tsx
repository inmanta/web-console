import React from "react";
import { words } from "@inmanta/web-console-core";
import { useRouteParams } from "@inmanta/web-console-core/Routing";
import { InstanceFormPage } from "@inmanta/web-console-feature-lsm/Components/InstanceFormPage";
import { EditForm } from "./EditForm";

/**
 * Page component for editing an instance
 *
 * @returns {React.FC} A React functional component that renders the edit instance page.
 */
export const Page: React.FC = () => {
  const { service, instance } = useRouteParams<"EditInstance">();

  return (
    <InstanceFormPage
      pageTitle={words("inventory.editInstance.title")}
      header={words("inventory.editInstance.header")}
      ariaLabel="EditInstance"
      serviceName={service}
      instanceId={instance}
    >
      {(serviceEntity, serviceInstance) => (
        <EditForm serviceEntity={serviceEntity} instance={serviceInstance} />
      )}
    </InstanceFormPage>
  );
};
