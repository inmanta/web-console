import React, { useContext } from "react";
import { Content, DropdownItem } from "@patternfly/react-core";
import { TrashAltIcon } from "@patternfly/react-icons";
import { VersionedServiceInstanceIdentifier, words } from "@inmanta/web-console-core";
import { DependencyContext } from "@inmanta/web-console-core/Dependency";
import { useAppAlert } from "@inmanta/web-console-core/Dependency/AppAlertContext";
import { ModalContext } from "@inmanta/web-console-core/Dependency/ModalContext";
import { useDeleteInstance } from "@inmanta/web-console-core/Queries/Slices/ServiceInstance";
import { ActionDisabledTooltip } from "@inmanta/web-console-ui/Components/ActionDisabledTooltip";
import { ConfirmUserActionForm } from "@inmanta/web-console-ui/Components/ConfirmUserActionForm";

interface Props extends VersionedServiceInstanceIdentifier {
  /** The identity shown to the user: the service identity attribute value, or the id when the service has none. */
  displayIdentity: string;

  /** The `web_title` of the service, or its name when it has none. */
  serviceTitle: string;
  isDisabled?: boolean;

  /** Custom confirmation prompt from the on_delete transfer's `web_confirm` annotation. Falls back to the default confirmation text when absent. */
  webConfirm?: string;

  /** Called when the confirmation modal opens, e.g. to collapse the dropdown the action is in. */
  onModalOpen?: () => void;
}

/**
 * The Delete item of an instance's actions dropdown. It asks for confirmation in a modal, then deletes the instance.
 * It is disabled when the environment is halted.
 *
 * @props {Props} props - The props of the component.
 *  @prop {string} id - The id of the instance.
 *  @prop {string} service_entity - The service entity of the instance.
 *  @prop {ParsedNumber} version - The current version of the instance.
 *  @prop {string} displayIdentity - The identity shown to the user.
 *  @prop {string} serviceTitle - The `web_title` of the service, or its name when it has none.
 *  @prop {boolean} [isDisabled] - Whether the action is disabled.
 *  @prop {string} [webConfirm] - Custom confirmation prompt from the on_delete transfer's `web_confirm` annotation.
 *  @prop {function} [onModalOpen] - Called when the confirmation modal opens.
 * @returns {React.FC<Props>} The Delete dropdown item.
 */
export const DeleteAction: React.FC<Props> = ({
  id,
  service_entity,
  version,
  displayIdentity,
  serviceTitle,
  isDisabled,
  webConfirm,
  onModalOpen,
}) => {
  const { triggerModal } = useContext(ModalContext);
  const { environmentHandler } = useContext(DependencyContext);
  const isHalted = environmentHandler.useIsHalted();
  const disabled = isDisabled || isHalted;

  const openModal = (): void => {
    triggerModal({
      title: words("inventory.deleteInstance.title"),
      ariaLabel: `${displayIdentity}-Delete-Modal`,
      dataTestId: `${displayIdentity}-Delete-Modal`,
      iconVariant: "danger",
      content: (
        <DeleteModalContent
          id={id}
          service_entity={service_entity}
          version={version}
          prompt={
            webConfirm ?? words("inventory.deleteInstance.header")(displayIdentity, serviceTitle)
          }
        />
      ),
    });
    onModalOpen?.();
  };

  return (
    <ActionDisabledTooltip
      isDisabled={disabled}
      testingId={words("delete")}
      tooltipContent={
        isHalted ? words("environment.halt.tooltip") : words("inventory.statustab.actionDisabled")
      }
    >
      <DropdownItem
        itemId="delete"
        onClick={openModal}
        isDisabled={disabled}
        isDanger={!disabled}
        icon={<TrashAltIcon />}
      >
        {words("delete")}
      </DropdownItem>
    </ActionDisabledTooltip>
  );
};

interface DeleteModalContentProps extends VersionedServiceInstanceIdentifier {
  prompt: string;
}

/**
 * The content of the Delete modal: the prompt, and the buttons that confirm and send the request.
 */
const DeleteModalContent: React.FC<DeleteModalContentProps> = ({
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
      closeModal();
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
