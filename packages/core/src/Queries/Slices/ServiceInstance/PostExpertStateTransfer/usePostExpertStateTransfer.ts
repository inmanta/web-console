import { useContext } from "react";
import {
  UseMutationOptions,
  UseMutationResult,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { ParsedNumber } from "@inmanta/web-console-core";
import { DependencyContext } from "@inmanta/web-console-core/Dependency";
import { usePost } from "@inmanta/web-console-core/Queries/Helpers";
import { getInstanceKey } from "../GetInstance";
import { getInstanceLogsKey } from "../GetInstanceLogs";

/**
 * Required attributes to construct the post request to force update the state of an instance in Expert mode
 */
interface PostExpertStateTransfer {
  message: string;
  current_version: ParsedNumber;
  target_state: string;
  operation?: string;
}

/**
 * React Query to Force update the state of an instance in expert mode.
 * On success, the instance queries (the inventory and the instance details) and the instance logs are invalidated.
 *
 * @param {string} instance_id - the UUID of the instance
 * @param {string } service_entity - The service entity type of the instance
 * @returns {UseMutationResult<void, Error, PostExpertStateTransfer, unknown>} The useMutation ReactQuery Hook
 */
export const usePostExpertStateTransfer = (
  instance_id: string,
  service_entity: string,
  options?: UseMutationOptions<void, Error, PostExpertStateTransfer>
): UseMutationResult<void, Error, PostExpertStateTransfer, unknown> => {
  const client = useQueryClient();
  const { environmentHandler } = useContext(DependencyContext);
  const env = environmentHandler.useId();
  const post = usePost(env)<PostExpertStateTransfer>;

  return useMutation({
    mutationFn: (data) =>
      post(`/lsm/v1/service_inventory/${service_entity}/${instance_id}/expert/state`, data),
    ...options,
    onSuccess: (...args) => {
      client.invalidateQueries({ queryKey: getInstanceKey.root() });
      client.invalidateQueries({ queryKey: getInstanceLogsKey.root() });

      return options?.onSuccess?.(...args);
    },
  });
};
