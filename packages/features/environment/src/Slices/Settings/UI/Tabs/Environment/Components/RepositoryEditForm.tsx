import React, { useState } from "react";
import {
  ActionList,
  ActionListGroup,
  ActionListItem,
  Button,
  CardBody,
  Form,
  HelperText,
  HelperTextItem,
} from "@patternfly/react-core";
import { FlatEnvironment, words } from "@inmanta/web-console-core";
import { TextField } from "@inmanta/web-console-feature-environment/Components/FormFields";
import { RepositoryDraft } from "../types";
import { useModifyEnvironmentWithAlerts } from "../useModifyEnvironmentWithAlerts";

interface Props {
  environment: Pick<FlatEnvironment, "id" | "name" | "repo_url" | "repo_branch">;
  onClose: () => void;
}

/**
 * The Edit form of the Model repository card: saves the URL and branch of the repository together.
 *
 * @props {Props} props - The props of the component.
 *  @prop {Pick<FlatEnvironment, "id" | "name" | "repo_url" | "repo_branch">} environment - The
 *    environment to edit the repository of, which fills the form.
 *  @prop {() => void} onClose - Called after a successful save or on Cancel.
 * @returns {React.FC<Props>} The body of the Model repository card while editing.
 */
export const RepositoryEditForm: React.FC<Props> = ({ environment, onClose }) => {
  const modifyEnvironment = useModifyEnvironmentWithAlerts(environment.id);
  const [draft, setDraft] = useState<RepositoryDraft>({
    repo_url: environment.repo_url,
    repo_branch: environment.repo_branch,
  });

  const save = () => {
    modifyEnvironment.mutate(
      {
        name: environment.name,
        repository: draft.repo_url.trim(),
        branch: draft.repo_branch.trim(),
      },
      { onSuccess: onClose }
    );
  };

  return (
    <CardBody>
      <Form onSubmit={(event) => event.preventDefault()}>
        <TextField
          label={words("settings.environment.repository.url")}
          value={draft.repo_url}
          onChange={(repo_url) => setDraft({ ...draft, repo_url })}
          tooltip={words("createEnv.repository.tooltip")}
        />
        <TextField
          label={words("settings.environment.repository.branch")}
          value={draft.repo_branch}
          onChange={(repo_branch) => setDraft({ ...draft, repo_branch })}
          tooltip={words("createEnv.branch.tooltip")}
        />
        <HelperText>
          <HelperTextItem>{words("settings.environment.repository.nextCompile")}</HelperTextItem>
        </HelperText>
        <ActionList>
          <ActionListGroup>
            <ActionListItem>
              <Button variant="primary" onClick={save} isLoading={modifyEnvironment.isPending}>
                {words("save")}
              </Button>
            </ActionListItem>
            <ActionListItem>
              <Button variant="link" onClick={onClose}>
                {words("cancel")}
              </Button>
            </ActionListItem>
          </ActionListGroup>
        </ActionList>
      </Form>
    </CardBody>
  );
};
