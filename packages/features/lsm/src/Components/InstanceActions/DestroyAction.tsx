import React, { useContext } from "react";
import { Content, DropdownItem } from "@patternfly/react-core";
import { WarningTriangleIcon } from "@patternfly/react-icons";
import { VersionedServiceInstanceIdentifier, words } from "@inmanta/web-console-core";
import { DependencyContext } from "@inmanta/web-console-core/Dependency";
import { useAppAlert } from "@inmanta/web-console-core/Dependency/AppAlertContext";
import { ModalContext } from "@inmanta/web-console-core/Dependency/ModalContext";
import { useDestroyInstance } from "@inmanta/web-console-core/Queries/Slices/ServiceInstance";
import { ConfirmUserActionForm } from "@inmanta/web-console-ui/Components/ConfirmUserActionForm";

interface Props extends VersionedServiceInstanceIdentifier {
  /** The identity shown to the user: the service identity attribute value, or the id when the service has none. */
  displayIdentity: string;

  /** The `web_title` of the service, or its name when it has none. */
  serviceTitle: string;

  /** Called when the confirmation modal opens, e.g. to collapse the dropdown the action is in. */
  onModalOpen?: () => void;

  /** Called once the instance is destroyed, e.g. to leave the page of the instance. */
  onDestroyed?: () => void;
}

/**
 * The Destroy item of an instance's actions dropdown, an expert action. It asks for confirmation in a modal,
 * then destroys the instance. Unlike Delete, it stays enabled when the environment is halted.
 *
 * @props {Props} props - The props of the component.
 *  @prop {string} id - The id of the instance.
 *  @prop {string} service_entity - The service entity of the instance.
 *  @prop {ParsedNumber} version - The current version of the instance.
 *  @prop {string} displayIdentity - The identity shown to the user.
 *  @prop {string} serviceTitle - The `web_title` of the service, or its name when it has none.
 *  @prop {function} [onModalOpen] - Called when the confirmation modal opens.
 *  @prop {function} [onDestroyed] - Called once the instance is destroyed.
 * @returns {React.FC<Props>} The Destroy dropdown item.
 */
export const DestroyAction: React.FC<Props> = ({
  id,
  service_entity,
  version,
  displayIdentity,
  serviceTitle,
  onModalOpen,
  onDestroyed,
}) => {
  const { triggerModal } = useContext(ModalContext);

  const openModal = (): void => {
    triggerModal({
      title: words("inventory.destroyInstance.title"),
      iconVariant: "danger",
      content: (
        <DestroyModalContent
          id={id}
          service_entity={service_entity}
          version={version}
          prompt={words("inventory.destroyInstance.header")(displayIdentity, serviceTitle)}
          onDestroyed={onDestroyed}
        />
      ),
    });
    onModalOpen?.();
  };

  return (
    <DropdownItem
      itemId="expert-destroy"
      style={{
        backgroundColor: "var(--pf-t--global--color--nonstatus--red--default)",
      }}
      isDanger
      onClick={openModal}
      icon={<WarningTriangleIcon />}
    >
      {words("inventory.destroyInstance.button")}
    </DropdownItem>
  );
};

interface DestroyModalContentProps extends VersionedServiceInstanceIdentifier {
  prompt: string;
  onDestroyed?: () => void;
}

/**
 * The content of the Destroy modal: the prompt, and the buttons that confirm and send the request.
 */
const DestroyModalContent: React.FC<DestroyModalContentProps> = ({
  id,
  service_entity,
  version,
  prompt,
  onDestroyed,
}) => {
  const { closeModal } = useContext(ModalContext);
  const { authHelper } = useContext(DependencyContext);
  const { notifyError } = useAppAlert();
  const message = words("instanceDetails.API.message.update")(authHelper.getUser());

  const { mutate, isPending } = useDestroyInstance(id, service_entity, version, message, {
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
