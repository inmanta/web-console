import React, { useContext } from "react";
import { Button } from "@patternfly/react-core";
import { type HaltOrResume, words } from "@inmanta/web-console-core";
import { ModalContext } from "@inmanta/web-console-core/Dependency/ModalContext";

/**
 * Returns a function that asks to confirm halting or resuming the environment, and calls
 * `onConfirm` with that action when the user confirms.
 */
export const useHaltOrResumeModal = (
  onConfirm: (action: HaltOrResume) => void
): ((action: HaltOrResume) => void) => {
  const { triggerModal, closeModal } = useContext(ModalContext);

  return (action: HaltOrResume) =>
    triggerModal({
      title: words(`environment.${action}.title`),
      content: words(`environment.${action}.details`),
      actions: [
        <Button key="confirm" variant="primary" onClick={() => onConfirm(action)}>
          {words("yes")}
        </Button>,
        <Button key="cancel" variant="link" onClick={closeModal}>
          {words("no")}
        </Button>,
      ],
    });
};
