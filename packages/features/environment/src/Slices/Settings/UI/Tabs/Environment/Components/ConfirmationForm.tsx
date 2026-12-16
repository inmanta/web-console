import React, { useContext, useState } from "react";
import { ActionGroup, Button, Form, FormAlert, FormGroup, TextInput } from "@patternfly/react-core";
import { useQueryClient } from "@tanstack/react-query";
import { FlatEnvironment, words } from "@inmanta/web-console-core";
import { DependencyContext } from "@inmanta/web-console-core/Dependency";
import { ModalContext } from "@inmanta/web-console-core/Dependency/ModalContext";
import {
  useClearEnvironment,
  useDeleteEnvironment,
  getEnvironmentsKey,
  GetEnvironmentPreviewKey,
} from "@inmanta/web-console-core/Queries/Slices/Environment";
import { useNavigateTo } from "@inmanta/web-console-core/Routing";
import { AppAlert } from "@inmanta/web-console-ui/Components/AppAlert";
import { DangerZoneAction } from "../types";

interface Props {
  environment: Pick<FlatEnvironment, "id" | "name">;
  action: DangerZoneAction;
}

/**
 * The form in the confirmation dialog of the Danger zone card. The confirm button stays disabled
 * until the name of the environment is typed, and then clears or deletes the environment.
 *
 * @props {Props} props - The props of the component.
 *  @prop {Pick<FlatEnvironment, "id" | "name">} environment - The environment to clear or delete.
 *  @prop {DangerZoneAction} action - The action the form runs: clear or delete the environment.
 * @returns {React.FC<Props>} The confirmation form.
 */
export const ConfirmationForm: React.FC<Props> = ({ environment, action }) => {
  const { closeModal } = useContext(ModalContext);
  const { environmentHandler } = useContext(DependencyContext);
  const navigateTo = useNavigateTo();
  const client = useQueryClient();
  const allEnvironments = environmentHandler.useAll();

  const [typedName, setTypedName] = useState("");
  const [errorMessage, setErrorMessage] = useState<null | string>(null);
  const [isBusy, setIsBusy] = useState(false);
  const isTypedNameMatching = typedName === environment.name;
  const isConfirmDisabled = !isTypedNameMatching || isBusy;

  const redirectToHome = () => navigateTo("Dashboard", undefined, undefined, { replace: true });

  const deleteEnv = useDeleteEnvironment(environment.id, {
    onSuccess: async () => {
      // Resets without awaiting: the env selectors show loading instead of the deleted env.
      client.resetQueries({ queryKey: getEnvironmentsKey.root() });

      // Waits for the refetch so PageFrame sees the emptied list before the redirect.
      await client.refetchQueries({ queryKey: GetEnvironmentPreviewKey.root() });

      closeModal();

      // Filters the render snapshot: the await above doesn't refresh allEnvironments.
      // Opens a surviving env to skip the Provider's missing-env bounce; with none, the Provider toasts.
      const remaining = allEnvironments.filter((env) => env.id !== environment.id);

      if (remaining.length > 0) {
        navigateTo("Dashboard", undefined, `?env=${remaining[0].id}`, { replace: true });
      } else {
        redirectToHome();
      }
    },
    onError: (error) => {
      setErrorMessage(error.message);
      setIsBusy(false);
    },
  });

  const clearEnv = useClearEnvironment(environment.id, {
    onSuccess: () => {
      client.invalidateQueries({ queryKey: getEnvironmentsKey.root() });
      closeModal();
    },
    onError: (error) => {
      setErrorMessage(error.message);
      setIsBusy(false);
    },
  });

  const onConfirm = (): void => {
    setIsBusy(true);
    setErrorMessage(null);

    if (action === "delete") {
      deleteEnv.mutate();
    } else {
      clearEnv.mutate();
    }
  };

  return (
    <Form
      onSubmit={(event) => {
        event.preventDefault();

        if (!isBusy) {
          onConfirm();
        }
      }}
    >
      {errorMessage && (
        <FormAlert>
          <AppAlert testId="ErrorAlert" title={words("error")} message={errorMessage} isInline />
        </FormAlert>
      )}
      <FormGroup
        label={words("settings.environment.dangerZone.confirm.prompt")(environment.name)}
        fieldId="danger-zone-environment-name"
      >
        <TextInput
          id="danger-zone-environment-name"
          value={typedName}
          validated={isTypedNameMatching ? "success" : "default"}
          onChange={(_event, value) => setTypedName(value)}
          autoFocus
        />
      </FormGroup>
      <ActionGroup>
        <Button type="submit" variant="danger" isDisabled={isConfirmDisabled}>
          {words(`settings.environment.dangerZone.${action}.confirm.action`)}
        </Button>
        <Button variant="link" onClick={closeModal}>
          {words("cancel")}
        </Button>
      </ActionGroup>
    </Form>
  );
};
