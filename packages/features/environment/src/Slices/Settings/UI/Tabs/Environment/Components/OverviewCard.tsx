import React, { useCallback, useContext, useState } from "react";
import {
  ActionList,
  ActionListGroup,
  ActionListItem,
  Avatar,
  Button,
  Card,
  CardBody,
  CardHeader,
  CardTitle,
  Content,
  Flex,
  FlexItem,
  Form,
  Label,
} from "@patternfly/react-core";
import { RhUiEditIcon, RhUiLockIcon } from "@patternfly/react-icons";
import { FlatEnvironment, ProjectModel, words } from "@inmanta/web-console-core";
import { ImageHelper } from "@inmanta/web-console-core/Common";
import { DependencyContext } from "@inmanta/web-console-core/Dependency";
import { useCreateProject } from "@inmanta/web-console-core/Queries/Slices/Project";
import {
  CreatableSelectInput,
  ImageField,
  TextAreaField,
  TextField,
} from "@inmanta/web-console-feature-environment/Components/FormFields";
import { getEnvironmentInitials } from "../helpers";
import { OverviewDraft } from "../types";
import { useModifyEnvironmentWithAlerts } from "../useModifyEnvironmentWithAlerts";

interface Props {
  environment: FlatEnvironment;
  projects: ProjectModel[];
}

/**
 * The Overview card of the Environment tab: the icon (or the initials of the name), the name with
 * a Protected label, and the description. Its Edit button switches the card to a form that saves
 * the icon, name, description and project together.
 *
 * @props {Props} props - The props of the component.
 *  @prop {FlatEnvironment} environment - The environment to show and edit.
 *  @prop {ProjectModel[]} projects - The projects the environment can move to.
 * @returns {React.FC<Props>} The Overview card.
 */
export const OverviewCard: React.FC<Props> = ({ environment, projects }) => {
  const { environmentHandler } = useContext(DependencyContext);
  const isProtected = environmentHandler.useIsProtectedEnvironment();
  const modifyEnvironment = useModifyEnvironmentWithAlerts(environment.id);
  const createProject = useCreateProject();
  // null while the card shows the environment instead of the Edit form.
  const [draft, setDraft] = useState<OverviewDraft | null>(null);

  // Stable, because CreatableSelectInput calls it from an effect after it creates a project.
  const setDraftProjectName = useCallback(
    (projectName: string) => setDraft((draft) => draft && { ...draft, projectName }),
    []
  );

  const startEditing = () => {
    createProject.reset();
    setDraft({
      name: environment.name,
      description: environment.description || "",
      icon: environment.icon || "",
      projectName: environment.projectName,
    });
  };

  if (draft === null) {
    return (
      <Card id="settings-overview" component="section" aria-labelledby="settings-overview-title">
        <CardHeader
          actions={{
            actions: (
              <Button
                variant="secondary"
                icon={<RhUiEditIcon />}
                aria-label={words("settings.environment.overview.edit")}
                onClick={startEditing}
              >
                {words("edit")}
              </Button>
            ),
          }}
        >
          <Flex
            alignItems={{ default: "alignItemsCenter" }}
            flexWrap={{ default: "nowrap" }}
            spaceItems={{ default: "spaceItemsLg" }}
          >
            <Avatar
              size="lg"
              color="blue"
              alt=""
              src={environment.icon ? ImageHelper.addDataScheme(environment.icon) : undefined}
              initials={environment.icon ? undefined : getEnvironmentInitials(environment.name)}
            />
            <FlexItem>
              <Content component="small">
                {words("settings.environment.overview.inProject")(environment.projectName)}
              </Content>
              <Flex
                alignItems={{ default: "alignItemsCenter" }}
                spaceItems={{ default: "spaceItemsSm" }}
              >
                <CardTitle component="h2">{environment.name}</CardTitle>
                {isProtected && (
                  <Label icon={<RhUiLockIcon />}>
                    {words("settings.environment.overview.protected")}
                  </Label>
                )}
              </Flex>
              {environment.description ? (
                <Content component="p">{environment.description}</Content>
              ) : (
                <Content component="small">
                  <em>{words("settings.environment.overview.noDescription")}</em>
                </Content>
              )}
            </FlexItem>
          </Flex>
        </CardHeader>
      </Card>
    );
  }

  const isNameEmpty = draft.name.trim() === "";
  const selectedProject = projects.find((project) => project.name === draft.projectName);

  const save = () => {
    if (isNameEmpty || !selectedProject) {
      return;
    }

    modifyEnvironment.mutate(
      {
        name: draft.name.trim(),
        description: draft.description,
        icon: draft.icon,
        project_id: selectedProject.id,
      },
      { onSuccess: () => setDraft(null) }
    );
  };

  return (
    <Card id="settings-overview" component="section" aria-labelledby="settings-overview-title">
      <CardHeader>
        <CardTitle component="h2">{words("settings.environment.overview.edit")}</CardTitle>
      </CardHeader>
      <CardBody>
        <Form onSubmit={(event) => event.preventDefault()}>
          <ImageField
            label={words("settings.environment.overview.icon")}
            value={draft.icon}
            onChange={(icon) => setDraft({ ...draft, icon })}
          />
          <CreatableSelectInput
            isRequired
            label={words("settings.environment.overview.project")}
            value={draft.projectName}
            options={projects.map((project) => project.name)}
            onCreate={createProject}
            onSelect={setDraftProjectName}
          />
          <TextField
            isRequired
            label={words("name")}
            value={draft.name}
            onChange={(name) => setDraft({ ...draft, name })}
            errorMessage={
              isNameEmpty ? words("settings.environment.overview.nameRequired") : undefined
            }
          />
          <TextAreaField
            label={words("description")}
            value={draft.description}
            onChange={(_event, description) => setDraft({ ...draft, description })}
          />
          <ActionList>
            <ActionListGroup>
              <ActionListItem>
                <Button
                  variant="primary"
                  onClick={save}
                  isDisabled={isNameEmpty || !selectedProject}
                  isLoading={modifyEnvironment.isPending}
                >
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
    </Card>
  );
};
