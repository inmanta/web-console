import React from "react";
import { Form, ActionGroup, Button } from "@patternfly/react-core";
import { words } from "@inmanta/web-console-core";

interface Props {
  onSubmit: () => void;
  onCancel: () => void;

  /** Shows a spinner on the Yes button and disables both buttons, while the confirmed action runs. */
  isPending?: boolean;
}

/**
 * The Yes and No buttons that confirm or cancel an action in a modal.
 *
 * @props {Props} props - The props of the component.
 *  @prop {function} onSubmit - Called when the user clicks Yes.
 *  @prop {function} onCancel - Called when the user clicks No.
 *  @prop {boolean} [isPending] - Whether the confirmed action is running.
 * @returns {React.FC<Props>} The confirmation buttons.
 */
export const ConfirmUserActionForm: React.FC<Props> = ({ onSubmit, onCancel, isPending }) => {
  const preventDefault = (event: React.FormEvent) => {
    event.preventDefault();
  };

  return (
    <Form onSubmit={preventDefault}>
      <ActionGroup>
        <Button
          variant="primary"
          id="submit"
          data-testid="dialog-submit"
          onClick={onSubmit}
          isLoading={isPending}
          isDisabled={isPending}
        >
          {words("yes")}
        </Button>
        <Button
          variant="secondary"
          id="cancel"
          data-testid="dialog-cancel"
          onClick={onCancel}
          isDisabled={isPending}
        >
          {words("no")}
        </Button>
      </ActionGroup>
    </Form>
  );
};
