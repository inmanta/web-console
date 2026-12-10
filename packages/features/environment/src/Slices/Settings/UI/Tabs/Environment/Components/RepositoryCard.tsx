import React, { useState } from "react";
import {
  ActionList,
  ActionListGroup,
  ActionListItem,
  Button,
  Card,
  CardBody,
  CardHeader,
  CardTitle,
  DescriptionList,
  DescriptionListDescription,
  DescriptionListGroup,
  DescriptionListTerm,
  Divider,
  Form,
  HelperText,
  HelperTextItem,
  Label,
} from "@patternfly/react-core";
import { RhUiBranchIcon, RhUiEditIcon } from "@patternfly/react-icons";
import { FlatEnvironment, words } from "@inmanta/web-console-core";
import { TextField } from "@inmanta/web-console-feature-environment/Components/FormFields";
import { TextWithCopy } from "@inmanta/web-console-ui/Components/TextWithCopy";
import { getRepositoryLocation } from "../helpers";
import { RepositoryDraft } from "../types";
import { useModifyEnvironmentWithAlerts } from "../useModifyEnvironmentWithAlerts";

interface Props {
  environment: Pick<FlatEnvironment, "id" | "name" | "repo_url" | "repo_branch">;
}

/**
 * The Model repository card of the Environment tab: the URL and branch of the repository the
 * orchestrator compiles from, each with a copy button, and the host and path read from the URL.
 * Its Edit button switches the card to a form that saves the URL and branch together.
 *
 * @props {Props} props - The props of the component.
 *  @prop {Pick<FlatEnvironment, "id" | "name" | "repo_url" | "repo_branch">} environment - The
 *    environment to show and edit the repository of.
 * @returns {React.FC<Props>} The Model repository card.
 */
export const RepositoryCard: React.FC<Props> = ({ environment }) => {
  const modifyEnvironment = useModifyEnvironmentWithAlerts(environment.id);
  // null while the card shows the repository instead of the Edit form.
  const [draft, setDraft] = useState<RepositoryDraft | null>(null);
  const repositoryLocation = getRepositoryLocation(environment.repo_url);

  const save = () => {
    if (draft === null) {
      return;
    }

    modifyEnvironment.mutate(
      {
        name: environment.name,
        repository: draft.repo_url.trim(),
        branch: draft.repo_branch.trim(),
      },
      { onSuccess: () => setDraft(null) }
    );
  };

  const editButton = (
    <Button
      variant="secondary"
      icon={<RhUiEditIcon />}
      aria-label={words("settings.environment.repository.edit")}
      onClick={() =>
        setDraft({ repo_url: environment.repo_url, repo_branch: environment.repo_branch })
      }
    >
      {words("edit")}
    </Button>
  );

  return (
    <Card id="settings-repository" component="section" aria-labelledby="settings-repository-title">
      <CardHeader actions={draft === null ? { actions: editButton } : undefined}>
        <CardTitle component="h2" subtitle={words("settings.environment.repository.description")}>
          {words("settings.environment.repository.title")}
        </CardTitle>
      </CardHeader>
      {draft === null ? (
        <>
          <CardBody>
            {renderRow(
              words("settings.environment.repository.url"),
              environment.repo_url ? (
                <TextWithCopy
                  value={environment.repo_url}
                  tooltipContent={words("settings.environment.repository.copyUrl")}
                >
                  <code>{environment.repo_url}</code>
                </TextWithCopy>
              ) : (
                words("settings.notSet")
              )
            )}
          </CardBody>
          <Divider />
          <CardBody>
            {renderRow(
              words("settings.environment.repository.branch"),
              environment.repo_branch ? (
                <TextWithCopy
                  value={environment.repo_branch}
                  tooltipContent={words("settings.environment.repository.copyBranch")}
                >
                  <Label isCompact icon={<RhUiBranchIcon />}>
                    <code>{environment.repo_branch}</code>
                  </Label>
                </TextWithCopy>
              ) : (
                words("settings.notSet")
              )
            )}
          </CardBody>
          {repositoryLocation && (
            <>
              <Divider />
              <CardBody>
                {renderRow(
                  words("settings.environment.repository.host"),
                  words("settings.environment.repository.location")(
                    repositoryLocation.host,
                    repositoryLocation.path
                  )
                )}
              </CardBody>
            </>
          )}
        </>
      ) : (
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
              <HelperTextItem>
                {words("settings.environment.repository.nextCompile")}
              </HelperTextItem>
            </HelperText>
            <ActionList>
              <ActionListGroup>
                <ActionListItem>
                  <Button variant="primary" onClick={save} isLoading={modifyEnvironment.isPending}>
                    {words("save")}
                  </Button>
                </ActionListItem>
                <ActionListItem>
                  <Button variant="link" onClick={() => setDraft(null)}>
                    {words("cancel")}
                  </Button>
                </ActionListItem>
              </ActionListGroup>
            </ActionList>
          </Form>
        </CardBody>
      )}
    </Card>
  );
};

/**
 * Renders one row of the repository: a term next to its value, with the same term width in every
 * row so the values line up.
 */
const renderRow = (term: string, description: React.ReactNode): React.ReactNode => (
  <DescriptionList isHorizontal horizontalTermWidthModifier={{ default: "10ch" }}>
    <DescriptionListGroup>
      <DescriptionListTerm>{term}</DescriptionListTerm>
      <DescriptionListDescription>{description}</DescriptionListDescription>
    </DescriptionListGroup>
  </DescriptionList>
);
