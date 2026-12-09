import { UseMutationResult } from "@tanstack/react-query";
import { ModifyEnvironmentParams, words } from "@inmanta/web-console-core";
import { useAppAlert } from "@inmanta/web-console-core/Dependency/AppAlertContext";
import { useModifyEnvironment } from "@inmanta/web-console-core/Queries/Slices/Environment";

/**
 * The mutation that saves the fields of an environment from the cards of the Environment tab. It
 * shows a success alert when the save succeeds, and an alert with the server's message when it
 * fails.
 */
export const useModifyEnvironmentWithAlerts = (
  environmentId: string
): UseMutationResult<void, Error, ModifyEnvironmentParams> => {
  const { notifySuccess, notifyError } = useAppAlert();

  return useModifyEnvironment(environmentId, {
    onSuccess: () => notifySuccess({ title: words("settings.update") }),
    onError: (error) =>
      notifyError({ title: words("settings.update.failed"), message: error.message }),
  });
};
