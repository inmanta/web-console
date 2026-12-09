import { useQueryClient } from "@tanstack/react-query";
import { type HaltOrResume, words } from "@inmanta/web-console-core";
import { useAppAlert } from "@inmanta/web-console-core/Dependency/AppAlertContext";
import { useHaltEnvironment } from "../HaltEnvironment";
import { useResumeEnvironment } from "../ResumeEnvironment";

const closeBlockingModal = (): void => {
  document.dispatchEvent(new CustomEvent("close-blocking-modal"));
};

/**
 * Returns a function that halts or resumes the selected environment. The blocking modal shows
 * while the request runs, every query refetches after it, and an error shows as an alert.
 */
export const useHaltOrResumeEnvironment = (): ((action: HaltOrResume) => void) => {
  const client = useQueryClient();
  const { notifyError } = useAppAlert();

  const mutationOptions = {
    onSuccess: () => {
      client.refetchQueries();
      closeBlockingModal();
    },
    onError: (error: Error) => {
      notifyError({ title: words("error.title"), message: error.message });
      closeBlockingModal();
    },
  };
  const haltEnvironment = useHaltEnvironment(mutationOptions);
  const resumeEnvironment = useResumeEnvironment(mutationOptions);

  return (action: HaltOrResume) => {
    document.dispatchEvent(new CustomEvent(`${action}-event`));

    if (action === "halt") {
      haltEnvironment.mutate();
    } else {
      resumeEnvironment.mutate();
    }
  };
};
