import { useContext } from "react";
import {
  UseMutationOptions,
  UseMutationResult,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { EnvironmentSettings } from "@inmanta/web-console-core";
import { DependencyContext } from "@inmanta/web-console-core/Dependency";
import { usePost } from "@inmanta/web-console-core/Queries/Helpers";
import { GetEnvironmentPreviewKey } from "../GetEnvironmentPreview";
import { getEnvironmentSettingsKey } from "../GetEnvironmentSettings";

/**
 * Interface for the parameters for the update environment setting mutation.
 */
interface UpdateParams {
  id: string;
  value: EnvironmentSettings.Value;
}

/**
 * The mutation options of the update environment setting hook.
 */
type UpdateOptions = UseMutationOptions<void, Error, UpdateParams> & {
  /** Whether the environment settings and preview are refetched after an update. True by default. */
  refetchOnSuccess?: boolean;
};

/**
 * React Query hook for updating an environment setting. After an update it refetches the
 * environment settings and preview, unless `refetchOnSuccess` is false, and then calls the
 * caller's `onSuccess`.
 *
 * @returns {UseMutationResult<void, Error, UpdateParams, unknown>} The mutation object for updating an environment setting.
 */
export const useUpdateEnvironmentSetting = ({
  refetchOnSuccess = true,
  ...options
}: UpdateOptions = {}): UseMutationResult<void, Error, UpdateParams> => {
  const { environmentHandler } = useContext(DependencyContext);
  const env = environmentHandler.useId();
  const post = usePost(env);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, value }) => post(`/api/v2/environment_settings/${id}`, { value }),
    ...options,
    onSuccess: (...args) => {
      if (refetchOnSuccess) {
        queryClient.refetchQueries({ queryKey: getEnvironmentSettingsKey.root() });
        queryClient.refetchQueries({ queryKey: GetEnvironmentPreviewKey.root() });
      }

      return options.onSuccess?.(...args);
    },
  });
};
