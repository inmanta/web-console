import React, { useCallback, useContext } from "react";
import { useLocation, useNavigate } from "react-router";
import { Button, Flex, FlexItem } from "@patternfly/react-core";
import { words } from "@inmanta/web-console-core";
import { DependencyContext } from "@inmanta/web-console-core/Dependency";
import { useAppAlert } from "@inmanta/web-console-core/Dependency/AppAlertContext";
import { ServiceOrder } from "@inmanta/web-console-core/Domain/serviceOrderModel";
import { usePostOrder } from "@inmanta/web-console-core/Queries/Slices/Order";
import { usePostMetadata } from "@inmanta/web-console-core/Queries/Slices/ServiceInstance";
import { getShapesCoordinates, getServiceOrderItemsArray } from "../Data/Helpers";
import { ComposerContext } from "../Data/context";

/**
 * Properties for the ComposerActions component.
 *
 * @interface
 * @prop {string} serviceName - The name of the service.
 * @prop {boolean} editable - A flag indicating if the diagram is editable.
 */
interface Props {
  serviceName: string;
  editable: boolean;
}

/**
 * The actions of the Composer: cancel creating or editing an instance, or send the
 * serviceOrderItems to the backend, with feedback notifications to the user.
 *
 * @props {Props} props - The properties passed to the component.
 * @prop {string} props.serviceName - The name of the service.
 * @prop {boolean} props.editable - A flag indicating if the diagram is editable.
 *
 * @returns {React.FC} The ComposerActions component.
 */
export const ComposerActions: React.FC<Props> = ({ serviceName, editable }) => {
  const { mainService, serviceInstance, serviceOrderItems, canvasState, hasValidationErrors } =
    useContext(ComposerContext);
  const { routeManager } = useContext(DependencyContext);
  const { notifyError } = useAppAlert();
  const isDisabled = serviceOrderItems.size < 1 || hasValidationErrors;
  const location = useLocation();

  const metadataMutation = usePostMetadata();
  const orderMutation = usePostOrder({
    onSuccess: (response: { data: ServiceOrder }) => {
      const newUrl = routeManager.getUrl("OrderDetails", {
        id: response.data.id,
      });

      navigate(`${newUrl}${location.search}`);
    },
    onError: (response: Error) => {
      notifyError({
        title: words("instanceComposer.failed.title"),
        message: response.message,
      });
    },
  });

  const navigate = useNavigate();
  const url = routeManager.useUrl("Inventory", {
    service: serviceName,
  });
  const handleRedirect = useCallback(() => navigate(url), [navigate, url]);

  /**
   * Handles the filtering of the unchanged entities and sending serviceOrderItems to the backend.
   *
   */
  const handleDeploy = () => {
    const coordinates = getShapesCoordinates(canvasState);

    const orderItems = getServiceOrderItemsArray(serviceOrderItems).map((instance) => ({
      ...instance,
      metadata: {
        coordinates: JSON.stringify({
          version: "v2",
          data: coordinates,
        }),
      },
    }));

    // Writes the coordinates to the instance metadata separately: the order endpoint doesn't take
    // metadata in updates.
    if (serviceInstance) {
      metadataMutation.mutate({
        service_entity: mainService?.name || "",
        service_id: serviceInstance.id,
        key: "coordinates",
        body: {
          current_version: serviceInstance.version,
          value: JSON.stringify({
            version: "v2",
            data: coordinates,
          }),
        },
      });
    }

    orderMutation.mutate(orderItems);
  };

  return (
    <Flex
      justifyContent={{
        default: "justifyContentFlexEnd",
      }}
      alignItems={{ default: "alignItemsFlexEnd" }}
    >
      <FlexItem>
        <Flex spacer={{ default: "spacerMd" }} alignItems={{ default: "alignItemsCenter" }}>
          <Button variant="tertiary" width={200} onClick={handleRedirect}>
            {words("cancel")}
          </Button>
          {editable && (
            <Button
              variant="primary"
              width={200}
              onClick={handleDeploy}
              isDisabled={isDisabled}
              data-testid="deploy-button"
            >
              {words("deploy")}
            </Button>
          )}
        </Flex>
      </FlexItem>
    </Flex>
  );
};
