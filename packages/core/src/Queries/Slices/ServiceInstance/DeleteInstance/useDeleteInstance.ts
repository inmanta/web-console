import { useContext } from "react";
import {
  UseMutationOptions,
  UseMutationResult,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { ParsedNumber } from "@inmanta/web-console-core";
import { DependencyContext } from "@inmanta/web-console-core/Dependency";
import { useDelete } from "@inmanta/web-console-core/Queries/Helpers";
import { getInstanceKey } from "../GetInstance";
import { getInstanceLogsKey } from "../GetInstanceLogs";

/**
 * React Query hook for Deleting an instance.
 * On success, the instance queries (the inventory and the instance details) and the instance logs are invalidated.
 *
 * @returns {Mutation} - The mutation object provided by `useMutation` hook.
 */
export const useDeleteInstance = (
  instance_id: string,
  service_entity: string,
  version: ParsedNumber,
  options?: UseMutationOptions<void, Error, void, unknown>
): UseMutationResult<void, Error, void, unknown> => {
  const client = useQueryClient();
  const { environmentHandler } = useContext(DependencyContext);
  const env = environmentHandler.useId();
  const deleteFn = useDelete(env);

  return useMutation({
    mutationFn: () =>
      deleteFn(
        `/lsm/v1/service_inventory/${service_entity}/${instance_id}?current_version=${version}`
      ),
    ...options,
    onSuccess: (...args) => {
      client.invalidateQueries({ queryKey: getInstanceKey.root() });
      client.invalidateQueries({ queryKey: getInstanceLogsKey.root() });

      return options?.onSuccess?.(...args);
    },
  });
};
