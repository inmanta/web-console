import React, { FormEvent, useContext, useState } from "react";
import {
  DropdownGroup,
  DropdownItem,
  Form,
  FormGroup,
  FormSelect,
  FormSelectOption,
  TextArea,
  Content,
} from "@patternfly/react-core";
import { ParsedNumber, words } from "@inmanta/web-console-core";
import { DependencyContext } from "@inmanta/web-console-core/Dependency";
import { useAppAlert } from "@inmanta/web-console-core/Dependency/AppAlertContext";
import { ModalContext } from "@inmanta/web-console-core/Dependency/ModalContext";
import { usePostExpertStateTransfer } from "@inmanta/web-console-core/Queries/Slices/ServiceInstance";
import { AppAlert } from "@inmanta/web-console-ui/Components/AppAlert";
import { ConfirmUserActionForm } from "@inmanta/web-console-ui/Components/ConfirmUserActionForm";

interface Props {
  /** The id of the instance. */
  instanceId: string;

  /** The name of the service entity of the instance. */
  serviceName: string;

  /** The current version of the instance. */
  version: ParsedNumber;

  targets: string[];

  /** The identity shown to the user: the service identity attribute value, or the id when the service has none. */
  displayIdentity: string;

  /** Called when the confirmation modal opens, e.g. to collapse the dropdown the action is in. */
  onModalOpen?: () => void;
}

/**
 * The ExpertStateTransfer Component
 *
 * @props {Props} props - The props of the components
 *  @prop {string[]} targets - a list of available states targets for the expert mode
 *  @prop {string} instanceId - the UUID of the instance
 *  @prop {string} serviceName - the service entity type of the instance
 *  @prop {ParsedNumber} version - the current version of the instance
 *  @prop {string} displayIdentity - the identity shown to the user
 *  @prop {function} [onModalOpen] - called when the confirmation modal opens
 * @returns {React.FC<Props>} A React Component displaying the Expert State transfer Dropdown Item
 */
export const ExpertStateTransfer: React.FC<Props> = ({
  instanceId,
  serviceName,
  version,
  displayIdentity,
  targets = [],
  onModalOpen,
}) => {
  const { triggerModal } = useContext(ModalContext);

  /**
   * Opens the modal that confirms the forced transfer to the selected state.
   *
   * @param {string} value - selected state
   */
  const onStateSelect = (value: string) => {
    triggerModal({
      title: words("instanceDetails.stateTransfer.confirmTitle"),
      content: (
        <ModalContent
          instanceId={instanceId}
          serviceName={serviceName}
          version={version}
          displayIdentity={displayIdentity}
          targetState={value}
        />
      ),
      iconVariant: "danger",
    });
    onModalOpen?.();
  };

  return (
    <>
      <DropdownGroup label={words("instanceDetails.forceState.label")}>
        {targets.map((target) => (
          <DropdownItem isDanger onClick={() => onStateSelect(target)} key={target}>
            {target}
          </DropdownItem>
        ))}
      </DropdownGroup>
    </>
  );
};

interface ModalContentProps {
  /** The id of the instance. */
  instanceId: string;

  /** The name of the service entity of the instance. */
  serviceName: string;

  /** The current version of the instance. */
  version: ParsedNumber;

  displayIdentity: string;
  targetState: string;
}

/**
 * The ModalContent Component
 *
 * @props {ModalContentProps} props - The props of the components
 *  @prop {string} instanceId - the UUID of the instance
 *  @prop {string} serviceName - the service entity type of the instance
 *  @prop {ParsedNumber} version - the current version of the instance
 *  @prop {string} displayIdentity - the identity shown to the user
 *  @prop {string} targetState - the target state to be set
 *
 * @returns {React.FC<ModalContentProps>} A React Component displaying the Modal Content
 */
const ModalContent: React.FC<ModalContentProps> = ({
  instanceId,
  serviceName,
  version,
  displayIdentity,
  targetState,
}) => {
  const { authHelper } = useContext(DependencyContext);
  const { closeModal } = useContext(ModalContext);
  const { notifyError } = useAppAlert();
  const username = authHelper.getUser();
  const [message, setMessage] = useState<string>(
    words("instanceDetails.API.message.update")(username)
  );

  const { mutate, isPending } = usePostExpertStateTransfer(instanceId, serviceName, {
    onSuccess: () => closeModal(),
    onError: (error) => {
      notifyError({
        title: error.message,
        testId: "error-toast-actions-error-message",
      });
    },
  });

  /**
   * The available expert state operation allowed by the Backend.
   */
  const expertStateOperations = [
    "clear candidate",
    "clear active",
    "clear rollback",
    "promote",
    "rollback",
  ];

  const [selectedOperation, setSelectedOperation] = useState<string>("");

  const onSelectOperation = (_event: FormEvent<HTMLSelectElement>, value: string) => {
    setSelectedOperation(value);
  };

  /**
   * Sends the request to force the instance into the target state.
   */
  const onSubmitForceState = (): void => {
    mutate({
      message: message,
      current_version: version,
      target_state: targetState,
      ...(selectedOperation && { operation: selectedOperation }),
    });
  };

  return (
    <>
      <Content component="p">
        {words("inventory.statustab.confirmMessage")(displayIdentity, targetState)}
      </Content>
      <br />
      <Form>
        <FormGroup label={words("instanceDetails.operation.selectLabel")} fieldId="operation">
          <FormSelect id="operation-select" value={selectedOperation} onChange={onSelectOperation}>
            <FormSelectOption key="no-op" label={words("instanceDetails.state.noOperation")} />
            {expertStateOperations.map((operation, index) => (
              <FormSelectOption key={index} value={operation} label={operation} />
            ))}
          </FormSelect>
        </FormGroup>
        <FormGroup label={words("message")} fieldId="expert-state-transfer-message">
          <TextArea
            id="expert-state-transfer-message"
            value={message}
            onChange={(_event, value) => setMessage(value)}
            aria-label="expert-state-transfer-message-input"
            data-testid={`${displayIdentity}-state-message`}
          />
        </FormGroup>
      </Form>
      <br />
      <AppAlert title={words("instanceDetails.expert.confirm.warning")} isInline />
      <ConfirmUserActionForm
        onSubmit={onSubmitForceState}
        onCancel={closeModal}
        isPending={isPending}
      />
    </>
  );
};
