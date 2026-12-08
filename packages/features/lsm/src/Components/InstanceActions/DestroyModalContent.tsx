import React, { useContext } from "react";
import { Content } from "@patternfly/react-core";
import { ParsedNumber, words } from "@inmanta/web-console-core";
import { DependencyContext } from "@inmanta/web-console-core/Dependency";
import { useAppAlert } from "@inmanta/web-console-core/Dependency/AppAlertContext";
import { ModalContext } from "@inmanta/web-console-core/Dependency/ModalContext";
import { useDestroyInstance } from "@inmanta/web-console-core/Queries/Slices/ServiceInstance";
import { ConfirmUserActionForm } from "@inmanta/web-console-ui/Components/ConfirmUserActionForm";

interface DestroyModalContentProps {
  /** The id of the instance. */
  instanceId: string;

  /** The name of the service entity of the instance. */
  serviceName: string;

  /** The current version of the instance. */
  version: ParsedNumber;

  prompt: string;
  onDestroyed?: () => void;
}

/**
 * The content of the Destroy modal: the prompt, and the buttons that confirm and send the request.
 */
export const DestroyModalContent: React.FC<DestroyModalContentProps> = ({
  instanceId,
  serviceName,
  version,
  prompt,
  onDestroyed,
}) => {
  const { closeModal } = useContext(ModalContext);
  const { authHelper } = useContext(DependencyContext);
  const { notifyError } = useAppAlert();
  const message = words("instanceDetails.API.message.update")(authHelper.getUser());

  const { mutate, isPending } = useDestroyInstance(instanceId, serviceName, version, message, {
    onSuccess: () => {
      closeModal();
      onDestroyed?.();
    },
    onError: (error) => {
      notifyError({
        title: words("inventory.destroyInstance.failed"),
        message: error.message,
        testId: "error-toast-actions-error-message",
      });
    },
  });

  return (
    <>
      <Content component="p">{prompt}</Content>
      <br />
      <Content component="p">{words("inventory.destroyInstance.text")}</Content>
      <ConfirmUserActionForm
        onSubmit={() => mutate()}
        onCancel={closeModal}
        isPending={isPending}
      />
    </>
  );
};
