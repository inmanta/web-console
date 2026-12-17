import React, { useState } from "react";
import {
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
  Label,
} from "@patternfly/react-core";
import { RhUiBranchIcon, RhUiEditIcon } from "@patternfly/react-icons";
import { FlatEnvironment, words } from "@inmanta/web-console-core";
import { TextWithCopy } from "@inmanta/web-console-ui/Components/TextWithCopy";
import { formatRepositoryUrlWithMaskedCredentials, getRepositoryLocation } from "../helpers";
import { RepositoryEditForm } from "./RepositoryEditForm";

interface Props {
  environment: Pick<FlatEnvironment, "id" | "name" | "repo_url" | "repo_branch">;
}

/**
 * The Model repository card of the Environment tab: the URL and branch of the repository the
 * orchestrator compiles from, each with a copy button when it is set, and a location row with the
 * host and path when the URL has them. The URL shows its credentials masked, while its copy button
 * and the Edit form keep the full URL. Its Edit button switches the card to the Edit form.
 *
 * @props {Props} props - The props of the component.
 *  @prop {Pick<FlatEnvironment, "id" | "name" | "repo_url" | "repo_branch">} environment - The
 *    environment to show and edit the repository of.
 * @returns {React.FC<Props>} The Model repository card.
 */
export const RepositoryCard: React.FC<Props> = ({ environment }) => {
  const [isEditing, setIsEditing] = useState(false);
  const repositoryLocation = getRepositoryLocation(environment.repo_url);

  const editButton = (
    <Button
      variant="secondary"
      icon={<RhUiEditIcon />}
      aria-label={words("settings.environment.repository.edit")}
      onClick={() => setIsEditing(true)}
    >
      {words("edit")}
    </Button>
  );

  return (
    <Card id="settings-repository" component="section" aria-labelledby="settings-repository-title">
      <CardHeader actions={isEditing ? undefined : { actions: editButton }}>
        <CardTitle component="h2" subtitle={words("settings.environment.repository.description")}>
          {words("settings.environment.repository.title")}
        </CardTitle>
      </CardHeader>
      {isEditing ? (
        <RepositoryEditForm environment={environment} onClose={() => setIsEditing(false)} />
      ) : (
        <>
          <CardBody>
            {renderRow(
              words("settings.environment.repository.url"),
              environment.repo_url ? (
                <TextWithCopy
                  value={environment.repo_url}
                  tooltipContent={words("settings.environment.repository.copyUrl")}
                >
                  <code>{formatRepositoryUrlWithMaskedCredentials(environment.repo_url)}</code>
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
                  words("settings.environment.repository.location"),
                  words("settings.environment.repository.locationValue")(
                    repositoryLocation.host,
                    repositoryLocation.path
                  )
                )}
              </CardBody>
            </>
          )}
        </>
      )}
    </Card>
  );
};

const renderRow = (term: string, description: React.ReactNode): React.ReactNode => (
  <DescriptionList isHorizontal horizontalTermWidthModifier={{ default: "10ch" }}>
    <DescriptionListGroup>
      <DescriptionListTerm>{term}</DescriptionListTerm>
      <DescriptionListDescription>{description}</DescriptionListDescription>
    </DescriptionListGroup>
  </DescriptionList>
);
