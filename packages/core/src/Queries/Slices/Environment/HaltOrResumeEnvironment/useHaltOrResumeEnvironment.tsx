import React, { useContext } from "react";
import { Button } from "@patternfly/react-core";
import { useQueryClient } from "@tanstack/react-query";
import { words } from "@inmanta/web-console-core";
import { useAppAlert } from "@inmanta/web-console-core/Dependency/AppAlertContext";
import { ModalContext } from "@inmanta/web-console-core/Dependency/ModalContext";
import { useHaltEnvironment } from "../HaltEnvironment";
import { useResumeEnvironment } from "../ResumeEnvironment";
import { HaltOrResume } from "./types";

const closeBlockingModal = (): void => {
  document.dispatchEvent(new CustomEvent("close-blocking-modal"));
};

/**
 * Returns a function that asks to confirm halting or resuming the selected environment, and does
 * it on Yes. The blocking modal shows while the request runs, every query refetches after it, and
 * an error shows as an alert.
 */
export const useHaltOrResumeEnvironment = (): ((action: HaltOrResume) => void) => {
  const client = useQueryClient();
  const { triggerModal, closeModal } = useContext(ModalContext);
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

  const haltOrResume = (action: HaltOrResume): void => {
    document.dispatchEvent(new CustomEvent(`${action}-event`));

    if (action === "halt") {
      haltEnvironment.mutate();
    } else {
      resumeEnvironment.mutate();
    }
  };

  return (action: HaltOrResume) =>
    triggerModal({
      title: words(`environment.${action}.title`),
      content: words(`environment.${action}.details`),
      actions: [
        <Button key="confirm" variant="primary" onClick={() => haltOrResume(action)}>
          {words("yes")}
        </Button>,
        <Button key="cancel" variant="link" onClick={closeModal}>
          {words("no")}
        </Button>,
      ],
    });
};
