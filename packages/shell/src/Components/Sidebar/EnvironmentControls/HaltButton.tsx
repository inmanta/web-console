import React, { useContext } from "react";
import { Button, Tooltip } from "@patternfly/react-core";
import { StopIcon } from "@patternfly/react-icons";
import { useQueryClient } from "@tanstack/react-query";
import { words } from "@inmanta/web-console-core";
import { useAppAlert } from "@inmanta/web-console-core/Dependency/AppAlertContext";
import { ModalContext } from "@inmanta/web-console-core/Dependency/ModalContext";
import { useHaltEnvironment } from "@inmanta/web-console-core/Queries/Slices/Environment";

/**
 * `HaltButton` is a React functional component that renders a button with a tooltip.
 *
 * @returns {React.FC} A button with a tooltip that triggers a modal when clicked.
 */
export const HaltButton: React.FC = () => {
  const client = useQueryClient();
  const { triggerModal, closeModal } = useContext(ModalContext);
  const { notifyError } = useAppAlert();

  const closeBlockingModal = () => {
    document.dispatchEvent(new CustomEvent("close-blocking-modal"));
  };

  const { mutate } = useHaltEnvironment({
    onSuccess: () => {
      client.refetchQueries();
      closeBlockingModal();
    },
    onError: (error) => {
      notifyError({
        title: words("error.title"),
        message: error.message,
      });
      closeBlockingModal();
    },
  });

  /**
   * Opens the confirmation modal. Confirming dispatches a "halt-event", which opens the blocking
   * modal, and runs the halt environment command.
   */
  const handleModalToggle = (): void => {
    triggerModal({
      content: words("environment.halt.details"),
      title: words("environment.halt.title"),
      actions: [
        <Button
          key="confirm"
          variant="primary"
          onClick={() => {
            document.dispatchEvent(new CustomEvent("halt-event"));
            mutate();
          }}
        >
          {words("yes")}
        </Button>,
        <Button
          key="cancel"
          variant="link"
          onClick={() => {
            closeModal();
          }}
        >
          {words("no")}
        </Button>,
      ],
    });
  };

  return (
    <>
      <Tooltip content={<div>{words("environment.halt.button.tooltip")}</div>} position="right">
        <Button
          variant="stateful"
          state="attention"
          icon={<StopIcon />}
          onClick={handleModalToggle}
        >
          {words("environment.halt.button")}
        </Button>
      </Tooltip>
    </>
  );
};
