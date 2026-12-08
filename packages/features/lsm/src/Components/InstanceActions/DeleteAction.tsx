import React, { useContext } from "react";
import { DropdownItem } from "@patternfly/react-core";
import { TrashAltIcon } from "@patternfly/react-icons";
import { ParsedNumber, words } from "@inmanta/web-console-core";
import { DependencyContext } from "@inmanta/web-console-core/Dependency";
import { ModalContext } from "@inmanta/web-console-core/Dependency/ModalContext";
import { DeleteModalContent } from "./DeleteModalContent";

interface Props {
  /** The id of the instance. */
  instanceId: string;

  /** The name of the service entity of the instance. */
  serviceName: string;

  /** The current version of the instance. */
  version: ParsedNumber;

  /** The identity shown to the user: the service identity attribute value, or the id when the service has none. */
  displayIdentity: string;

  /** The `web_title` of the service, or its name when it has none. */
  serviceTitle: string;

  /** Whether the instance can't be deleted, e.g. no on_delete transfer from its current state. A halted environment disables it too. */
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
 *  @prop {string} instanceId - The id of the instance.
 *  @prop {string} serviceName - The service entity of the instance.
 *  @prop {ParsedNumber} version - The current version of the instance.
 *  @prop {string} displayIdentity - The identity shown to the user.
 *  @prop {string} serviceTitle - The `web_title` of the service, or its name when it has none.
 *  @prop {boolean} [isDisabled] - Whether the action is disabled.
 *  @prop {string} [webConfirm] - Custom confirmation prompt from the on_delete transfer's `web_confirm` annotation.
 *  @prop {function} [onModalOpen] - Called when the confirmation modal opens.
 * @returns {React.FC<Props>} The Delete dropdown item.
 */
export const DeleteAction: React.FC<Props> = ({
  instanceId,
  serviceName,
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
          instanceId={instanceId}
          serviceName={serviceName}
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
    <DropdownItem
      itemId="delete"
      onClick={openModal}
      isAriaDisabled={disabled}
      tooltipProps={
        disabled
          ? {
              content: isHalted
                ? words("environment.halt.tooltip")
                : words("inventory.statustab.actionDisabled"),
            }
          : undefined
      }
      isDanger={!disabled}
      icon={<TrashAltIcon />}
    >
      {words("delete")}
    </DropdownItem>
  );
};
