import React, { useContext } from "react";
import { DropdownItem } from "@patternfly/react-core";
import { WarningTriangleIcon } from "@patternfly/react-icons";
import { words } from "@inmanta/web-console-core";
import { ModalContext } from "@inmanta/web-console-core/Dependency/ModalContext";
import { DestroyModalContent } from "./DestroyModalContent";
import { InstanceActionTarget } from "./InstanceActionTarget";

interface Props extends InstanceActionTarget {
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
 *  @prop {string} instanceId - The id of the instance.
 *  @prop {string} serviceName - The name of the service.
 *  @prop {ParsedNumber} instanceVersion - The current version of the instance.
 *  @prop {string} displayIdentity - The identity shown to the user.
 *  @prop {string} serviceTitle - The `web_title` of the service, or its name when it has none.
 *  @prop {function} [onModalOpen] - Called when the confirmation modal opens.
 *  @prop {function} [onDestroyed] - Called once the instance is destroyed.
 * @returns {React.FC<Props>} The Destroy dropdown item.
 */
export const DestroyAction: React.FC<Props> = ({
  instanceId,
  serviceName,
  instanceVersion,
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
          instanceId={instanceId}
          serviceName={serviceName}
          instanceVersion={instanceVersion}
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
