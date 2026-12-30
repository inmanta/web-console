import React, { PropsWithChildren, useEffect, useState } from "react";
import { Modal, ModalVariant, ModalBody, ModalFooter, ModalHeader } from "@patternfly/react-core";
import {
  IconVariant,
  ModalContext,
  Params,
} from "@inmanta/web-console-core/Dependency/ModalContext";

/**
 * Our own class on the modal backdrop so the outside-press handler can detect
 * the backdrop without relying on PatternFly's version-specific internal class.
 */
export const BACKDROP_CLASS = "global-modal-backdrop";

/**
 * Keep menus and popovers in the modal's focus trap, outside its scrolling box.
 * PatternFly wraps the dialog in the trap. Fields outside the modal keep the default portal.
 */
export const getModalPopperContainer = (fieldId: string): HTMLElement =>
  document.getElementById(fieldId)?.closest(`.${BACKDROP_CLASS} [role="dialog"]`)?.parentElement ??
  document.body;

/**
 * `ModalProvider` is a React functional component that provides the `ModalContext`.
 *
 * This component maintains its own state for the modal's properties and provides the `triggerModal` and `closeModal` functions through the `ModalContext`.
 * The `triggerModal` function updates the modal's properties and opens the modal.
 * The `closeModal` function closes the modal and invokes `cancelCb` if one was provided.
 *
 * The provider uses the Modal component from the patternfly-react library. For more information
 * about the Modal component and its attributes, visit: https://www.patternfly.org/components/modal/
 *
 * @prop {Object} props - The properties passed to the component.
 * @prop {React.ReactNode} children - The children to be rendered within the `ModalContext.Provider`.
 * @returns {React.FC<PropsWithChildren>} A `ModalContext.Provider` that wraps the children and a `Modal`.
 */
export const ModalProvider: React.FC<PropsWithChildren> = ({ children }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [ariaLabel, setAriaLabel] = useState("GlobalModal");
  const [dataTestId, setDataTestId] = useState("GlobalModal");
  const [description, setDescription] = useState<React.ReactNode>();
  const [content, setContent] = useState<React.ReactNode>();
  const [actions, setAction] = useState<React.ReactNode | undefined>(undefined);
  const [variant, setVariant] = useState<ModalVariant>(ModalVariant.small);
  const [iconVariant, setIconVariant] = useState<IconVariant | undefined>("info");
  const [cancelCb, setCancelCb] = useState<(() => void) | null>(null);
  const [showClose, setShowClose] = useState(true);

  /**
   * Triggers the modal with the provided properties.
   *
   * This function updates the modal's properties and opens the modal.
   * The properties include the title, description, content, actions, variant, and icon variant.
   * The description defaults to `null` and actions default to `undefined` if not provided.
   * The variant defaults to `ModalVariant.small` if not provided.
   *
   * For more information about the Modal component and its attributes, visit:
   * https://www.patternfly.org/components/modal/
   *
   * @param {Params} params - The params to set for the modal.
   * @param {string} params.title - The title of the modal.
   * @param {string} [params.ariaLabel] - *optional* The aria-label of the modal.
   * @param {string} [params.dataTestId] - *optional* The data-testid attribute of the modal.
   * @param {React.ReactNode} [params.description] - *optional* The description of the modal.
   * @param {React.ReactNode} params.content - The content of the modal.
   * @param {React.ReactNode | undefined} [params.actions] - *optional* The actions of the modal.
   * @param {ModalVariant} [params.variant] - *optional* The variant of the modal.
   * @param {IconVariant} [params.iconVariant] - *optional* The variant of the icon in the modal title, or an icon component.
   * @param {() => void} [params.cancelCb] - *optional* Callback invoked when the modal is closed.
   * @param {boolean} [params.showClose] - *optional* Whether to show the close button in the modal header.
   */
  const triggerModal = (params: Params) => {
    const {
      title,
      ariaLabel = "GlobalModal",
      dataTestId = "GlobalModal",
      description = null,
      content,
      actions = undefined,
      variant = ModalVariant.small,
      iconVariant,
      cancelCb = null,
      showClose = true,
    } = params;

    setCancelCb(cancelCb);
    setTitle(title);
    setDescription(description);
    setAriaLabel(ariaLabel);
    setDataTestId(dataTestId);
    setContent(content);
    setIsOpen(true);
    setAction(actions);
    setVariant(variant);
    // An icon component is a function, which setState would call as an updater, so it's wrapped.
    setIconVariant(() => iconVariant);
    setShowClose(showClose);
  };

  const closeModal = () => {
    setIsOpen(false);
    if (cancelCb) {
      cancelCb();
    }
  };

  useEffect(() => {
    if (!isOpen || !showClose) {
      return;
    }

    // Close only when the press starts on the backdrop, not inside the dialog,
    // so a press that begins in the dialog and ends on the backdrop is ignored.
    const handleMouseDown = (e: MouseEvent) => {
      if (e.button !== 0) {
        return;
      }

      const target = e.target as HTMLElement;
      if (
        target.closest(`.${BACKDROP_CLASS}`) !== null &&
        target.closest('[role="dialog"], [data-popper-placement]') === null
      ) {
        closeModal();
      }
    };

    document.addEventListener("mousedown", handleMouseDown);

    return () => document.removeEventListener("mousedown", handleMouseDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, showClose]);

  return (
    <ModalContext.Provider
      value={{
        triggerModal,
        closeModal,
      }}
    >
      <Modal
        data-testid={dataTestId}
        aria-label={ariaLabel}
        backdropClassName={BACKDROP_CLASS}
        isOpen={isOpen}
        onClose={showClose ? closeModal : undefined}
        variant={variant}
        ouiaId="GlobalModal"
        // Blocking dialogs can contain only a spinner. The trap needs a tab stop.
        tabIndex={showClose ? undefined : 0}
      >
        {title && (
          <ModalHeader title={title} description={description} titleIconVariant={iconVariant} />
        )}
        {content && <ModalBody>{content}</ModalBody>}
        {actions && <ModalFooter>{actions}</ModalFooter>}
      </Modal>
      {children}
    </ModalContext.Provider>
  );
};
