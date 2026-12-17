import React, { useContext, useState } from "react";
import {
  ActionGroup,
  Button,
  Flex,
  FlexItem,
  Form,
  FormAlert,
  FormGroup,
  TextInput,
} from "@patternfly/react-core";
import { useQueryClient } from "@tanstack/react-query";
import styled from "styled-components";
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
import { EnvActions } from "./Actions";

interface Props {
  environment: Pick<FlatEnvironment, "id" | "name">;
  type: EnvActions;
}

/**
 * ConfirmationForm component. This component renders a confirmation form for deleting or clearing an environment.
 *
 * @props {Props} props - The component props.
 * @prop {FlatEnvironment} environment - An object that represents the environment. It is a subset of the `FlatEnvironment` type, including only the `id` and `name` properties.
 * @prop {EnvActions} type- The type of action to perform.
 *
 * @returns {React.FC<Props>} - The rendered confirmation form.
 */
export const ConfirmationForm: React.FC<Props> = ({ environment, type }) => {
  const { closeModal } = useContext(ModalContext);
  const { environmentHandler } = useContext(DependencyContext);
  const navigateTo = useNavigateTo();
  const client = useQueryClient();
  const allEnvironments = environmentHandler.useAll();

  const [candidateEnv, setCandidateEnv] = useState("");
  const [errorMessage, setErrorMessage] = useState<null | string>(null);
  const [isBusy, setIsBusy] = useState(false);
  const validated = environment.name === candidateEnv ? "success" : "default";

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

  /**
   * Handles the confirmation of the form based on the provided type.
   *
   * Sets the component to a busy state, clears any error message, and triggers the delete or clear
   * mutation. Success and error are handled in the mutation's own `onSuccess`/`onError` callbacks:
   * success redirects (for delete) and closes the modal, while an error sets the message and clears
   * the busy state.
   *
   * @param {EnvActions} type - The type of operation to perform.
   *
   * @returns {Promise<void>} A Promise that resolves when the operation is complete.
   */
  const onConfirm = async (type: EnvActions): Promise<void> => {
    setIsBusy(true);
    setErrorMessage(null);

    if (type === "delete") {
      deleteEnv.mutate();
    } else {
      clearEnv.mutate();
    }
  };

  return (
    <Form
      onSubmit={(event) => {
        event.preventDefault();

        if (validated !== "success" || isBusy) {
          return;
        }

        onConfirm(type);
      }}
    >
      {errorMessage && (
        <FormAlert>
          <AppAlert testId="ErrorAlert" title={words("error")} message={errorMessage} isInline />
        </FormAlert>
      )}
      <FormGroup
        label={
          <CustomLabel>
            {words("settings.tabs.environment.promptInput")(environment.name)}
          </CustomLabel>
        }
        type="text"
        fieldId="environmentName"
      >
        <TextInput
          id="environmentName"
          aria-label={`${type} environment check`}
          value={candidateEnv}
          validated={validated}
          onChange={(_event, val) => setCandidateEnv(val)}
          autoFocus
        />
      </FormGroup>
      <ActionGroup>
        <Flex flexWrap={{ default: "nowrap" }} gap={{ default: "gapSm" }}>
          <FlexItem>
            <Button
              aria-label={type}
              key="confirm"
              variant="danger"
              onClick={() => onConfirm(type)}
              isDisabled={validated !== "success" || isBusy}
            >
              {words(`settings.tabs.environment.${type}.warning.action`)}
            </Button>
          </FlexItem>

          <FlexItem>
            <Button icon={words("cancel")} key="cancel" variant="plain" onClick={closeModal} />
          </FlexItem>
        </Flex>
      </ActionGroup>
    </Form>
  );
};

const CustomLabel = styled.p`
  font-weight: normal;
`;
