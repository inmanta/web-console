import React, { useContext } from "react";
import { Content } from "@patternfly/react-core";
import { VersionedServiceInstanceIdentifier, words } from "@inmanta/web-console-core";
import { useAppAlert } from "@inmanta/web-console-core/Dependency/AppAlertContext";
import { ModalContext } from "@inmanta/web-console-core/Dependency/ModalContext";
import { useDeleteInstance } from "@inmanta/web-console-core/Queries/Slices/ServiceInstance";
import { ConfirmUserActionForm } from "@inmanta/web-console-ui/Components/ConfirmUserActionForm";

interface DeleteModalContentProps extends VersionedServiceInstanceIdentifier {
  prompt: string;
}

/**
 * The content of the Delete modal: the prompt, and the buttons that confirm and send the request.
 */
export const DeleteModalContent: React.FC<DeleteModalContentProps> = ({
  id,
  service_entity,
  version,
  prompt,
}) => {
  const { closeModal } = useContext(ModalContext);
  const { notifyError } = useAppAlert();

  const { mutate, isPending } = useDeleteInstance(id, service_entity, version, {
    onSuccess: () => closeModal(),
    onError: (error) => {
      notifyError({
        title: words("inventory.deleteInstance.failed"),
        message: error.message,
        testId: "error-toast-actions-error-message",
      });
    },
  });

  return (
    <>
      <Content component="p">{prompt}</Content>
      <ConfirmUserActionForm
        onSubmit={() => mutate()}
        onCancel={closeModal}
        isPending={isPending}
      />
    </>
  );
};
