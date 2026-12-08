import React, { useContext, useState } from "react";
import { Content, Form, FormGroup, TextArea } from "@patternfly/react-core";
import { ParsedNumber, words } from "@inmanta/web-console-core";
import { DependencyContext } from "@inmanta/web-console-core/Dependency";
import { useAppAlert } from "@inmanta/web-console-core/Dependency/AppAlertContext";
import { ModalContext } from "@inmanta/web-console-core/Dependency/ModalContext";
import { usePostStateTransfer } from "@inmanta/web-console-core/Queries/Slices/ServiceInstance";
import { ConfirmUserActionForm } from "@inmanta/web-console-ui/Components/ConfirmUserActionForm";

export interface StateTransferModalContentProps {
  /** The id of the instance. */
  instanceId: string;

  /** The name of the service entity of the instance. */
  serviceName: string;

  /** The current version of the instance. */
  version: ParsedNumber;

  /** The identity shown to the user: the service identity attribute value, or the id when the service has none. */
  displayIdentity: string;
  targetState: string;

  /** Custom confirmation prompt from the transfer's `web_confirm` annotation. Falls back to the default confirmation text when absent. */
  webConfirm?: string;
}

/**
 * Shared modal content used to confirm and execute a state transfer.
 */
export const StateTransferModalContent: React.FC<StateTransferModalContentProps> = ({
  instanceId,
  serviceName,
  version,
  displayIdentity,
  targetState,
  webConfirm,
}) => {
  const { authHelper } = useContext(DependencyContext);
  const username = authHelper.getUser();
  const { notifyError } = useAppAlert();
  const { closeModal } = useContext(ModalContext);
  const [message, setMessage] = useState<string>(
    words("instanceDetails.API.message.update")(username)
  );

  const { mutate, isPending } = usePostStateTransfer(instanceId, serviceName, {
    onSuccess: () => closeModal(),
    onError: (error) => {
      notifyError({
        title: error.message,
        testId: "error-toast-actions-error-message",
      });
    },
  });

  /**
   * Sends the request to move the instance to the target state.
   */
  const onSubmit = (): void => {
    mutate({
      message: message,
      current_version: version,
      target_state: targetState,
    });
  };

  return (
    <>
      <Content component="p">
        {webConfirm ?? words("inventory.statustab.confirmMessage")(displayIdentity, targetState)}
      </Content>
      <Form>
        <FormGroup label={words("message")} fieldId="state-transfer-message">
          <TextArea
            id="state-transfer-message"
            value={message}
            onChange={(_event, value) => setMessage(value)}
            aria-label="state-transfer-message-input"
            data-testid={`${displayIdentity}-state-message`}
          />
        </FormGroup>
      </Form>
      <ConfirmUserActionForm onSubmit={onSubmit} onCancel={closeModal} isPending={isPending} />
    </>
  );
};
