import { useMemo } from "react";
import { ServiceOrderItemRequest } from "@inmanta/web-console-core";
import { canvasStateToServiceOrderItems } from "../Helpers/deploymentHelpers";
import { ServiceEntityShape } from "../ServiceEntityShape";

interface UseServiceOrderItemsParams {
  canvasState: Map<string, ServiceEntityShape>;
}

interface UseServiceOrderItemsReturn {
  serviceOrderItems: Map<string, ServiceOrderItemRequest>;
  hasValidationErrors: boolean;
}

/**
 * Hook for managing service order items derivation and validation.
 * Converts canvas state to service order items and checks for validation errors.
 */
export const useServiceOrderItems = ({
  canvasState,
}: UseServiceOrderItemsParams): UseServiceOrderItemsReturn => {
  const serviceOrderItems = useMemo(
    () => canvasStateToServiceOrderItems(canvasState),
    [canvasState]
  );

  const hasValidationErrors = useMemo(() => {
    if (canvasState.size === 0) {
      return false;
    }

    for (const shape of canvasState.values()) {
      if (shape.isMarkedForDeletion) {
        continue;
      }

      shape.validateAttributes();

      if (shape.isMissingConnections(canvasState) || shape.hasAttributeValidationErrors) {
        return true;
      }
    }

    return false;
  }, [canvasState]);

  return { serviceOrderItems, hasValidationErrors };
};
