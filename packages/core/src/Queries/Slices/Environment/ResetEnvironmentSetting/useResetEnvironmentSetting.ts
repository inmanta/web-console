import { useContext } from "react";
import {
  UseMutationOptions,
  UseMutationResult,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { DependencyContext } from "@inmanta/web-console-core/Dependency";
import { useDelete } from "@inmanta/web-console-core/Queries/Helpers";
import { getEnvironmentSettingsKey } from "../GetEnvironmentSettings";

/**
 * The mutation options of the reset environment setting hook.
 */
type ResetOptions = UseMutationOptions<void, Error, string> & {
  /** Whether the environment settings are refetched after a reset. True by default. */
  refetchOnSuccess?: boolean;
};

/**
 * React Query hook for resetting an environment setting to its default value. After a reset it
 * refetches the environment settings, unless `refetchOnSuccess` is false, and then calls the
 * caller's `onSuccess`.
 *
 * @returns {UseMutationResult<void, Error, string, unknown>} The mutation object for resetting an environment setting.
 */
export const useResetEnvironmentSetting = ({
  refetchOnSuccess = true,
  ...options
}: ResetOptions = {}): UseMutationResult<void, Error, string> => {
  const client = useQueryClient();
  const { environmentHandler } = useContext(DependencyContext);
  const env = environmentHandler.useId();
  const deleteFn = useDelete(env);

  return useMutation({
    mutationFn: (id) => deleteFn(`/api/v2/environment_settings/${id}`),
    ...options,
    onSuccess: (...args) => {
      if (refetchOnSuccess) {
        client.refetchQueries({ queryKey: getEnvironmentSettingsKey.root() });
      }

      return options.onSuccess?.(...args);
    },
  });
};
