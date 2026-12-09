import React from "react";
import { Button } from "@patternfly/react-core";
import { useGetInstance } from "@inmanta/web-console-core/Queries/Slices/ServiceInstance";
import { Spinner } from "@inmanta/web-console-ui/Components/Spinner";

interface Props {
  instanceId: string;
  serviceName: string;
  onClick: (cellValue: string, serviceName?: string | undefined, instanceId?: string) => void;
}

/**
 * This component is used to display a button that links to a service instance.
 * It fetches the instance data from the API and displays the instance name.
 * @prop instanceId - The ID of the service instance.
 * @prop serviceName - The name of the service.
 * @prop onClick - The function to call when the button is clicked.
 */
export const InstanceCellButton: React.FC<Props> = ({ instanceId, serviceName, onClick }) => {
  const { data, isLoading, isError, isSuccess } = useGetInstance(
    serviceName,
    instanceId
  ).useOneTime();

  if (isLoading) {
    return <Spinner />;
  }

  if (isError) {
    return <>{instanceId}</>;
  }

  if (isSuccess) {
    const { service_identity_attribute_value } = data;
    const identifier = service_identity_attribute_value
      ? service_identity_attribute_value
      : instanceId;

    return (
      <Button variant="link" isInline onClick={() => onClick(identifier, serviceName, instanceId)}>
        {identifier}
      </Button>
    );
  }

  return null;
};
