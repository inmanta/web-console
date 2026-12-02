import React from "react";
import { words } from "@inmanta/web-console-core";
import { useRouteParams } from "@inmanta/web-console-core/Routing";
import { ServiceFormPage } from "@inmanta/web-console-feature-lsm/Components/InstanceFormPage";
import { CreateInstance } from "./CreateInstance";

/**
 * Page component for creating an instance
 *
 * @returns {React.FC} A React functional component that renders the create instance page.
 */
export const Page: React.FC = () => {
  const { service } = useRouteParams<"CreateInstance">();

  return (
    <ServiceFormPage
      pageTitle={words("inventory.createInstance.title")}
      ariaLabel="CreateInstance"
      serviceName={service}
    >
      {(serviceEntity) => <CreateInstance serviceEntity={serviceEntity} />}
    </ServiceFormPage>
  );
};
