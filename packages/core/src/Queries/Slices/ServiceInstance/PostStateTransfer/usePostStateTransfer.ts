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

interface PostStateTransfer {
  message: string;
  current_version: ParsedNumber;
  target_state: string;
}

/**
 * React Query to update the state of an instance.
 * On success, the instance queries (the inventory and the instance details) and the instance logs are invalidated.
 *
 * @param {string} instance_id - the UUID of the instance
 * @param {string } service_entity - The service entity type of the instance
 * @returns {UseMutationResult<void, Error, PostStateTransfer, unknown>} The useMutation ReactQuery Hook
 */
export const usePostStateTransfer = (
  instance_id: string,
  service_entity: string,
  options?: UseMutationOptions<void, Error, PostStateTransfer>
): UseMutationResult<void, Error, PostStateTransfer> => {
  const client = useQueryClient();
  const { environmentHandler } = useContext(DependencyContext);
  const env = environmentHandler.useId();
  const post = usePost(env)<PostStateTransfer>;

  return useMutation({
    mutationFn: (body) =>
      post(`/lsm/v1/service_inventory/${service_entity}/${instance_id}/state`, body),
    ...options,
    onSuccess: (...args) => {
      client.invalidateQueries({ queryKey: getInstanceKey.root() });
      client.invalidateQueries({ queryKey: getInstanceLogsKey.root() });

      return options?.onSuccess?.(...args);
    },
  });
};
