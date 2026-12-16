import React, { useState } from "react";
import {
  ActionList,
  ActionListGroup,
  ActionListItem,
  Button,
  CardBody,
  CardHeader,
  CardTitle,
  Form,
} from "@patternfly/react-core";
import { FlatEnvironment, ProjectModel, words } from "@inmanta/web-console-core";
import { useCreateProject } from "@inmanta/web-console-core/Queries/Slices/Project";
import {
  CreatableSelectInput,
  ImageField,
  TextAreaField,
  TextField,
} from "@inmanta/web-console-feature-environment/Components/FormFields";
import { OverviewDraft } from "../types";
import { useModifyEnvironmentWithAlerts } from "../useModifyEnvironmentWithAlerts";

interface Props {
  environment: FlatEnvironment;
  projects: ProjectModel[];
  onClose: () => void;
}

/**
 * The Edit form of the Overview card: saves the icon, name, description and project of the
 * environment together. Save stays disabled while the name or the project is empty.
 *
 * @props {Props} props - The props of the component.
 *  @prop {FlatEnvironment} environment - The environment to edit, which fills the form.
 *  @prop {ProjectModel[]} projects - The projects the environment can move to.
 *  @prop {() => void} onClose - Called after a successful save or on Cancel.
 * @returns {React.FC<Props>} The header and body of the Overview card while editing.
 */
export const OverviewEditForm: React.FC<Props> = ({ environment, projects, onClose }) => {
  const modifyEnvironment = useModifyEnvironmentWithAlerts(environment.id);
  const createProject = useCreateProject();
  const [draft, setDraft] = useState<OverviewDraft>({
    name: environment.name,
    description: environment.description || "",
    icon: environment.icon || "",
    projectName: environment.projectName,
  });

  const isNameEmpty = draft.name.trim() === "";
  const selectedProject = projects.find((project) => project.name === draft.projectName);

  const save = () => {
    if (!selectedProject) {
      return;
    }

    modifyEnvironment.mutate(
      {
        name: draft.name.trim(),
        description: draft.description,
        icon: draft.icon,
        project_id: selectedProject.id,
      },
      { onSuccess: onClose }
    );
  };

  return (
    <>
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
            onSelect={(projectName) => setDraft((draft) => ({ ...draft, projectName }))}
            errorMessage={
              draft.projectName ? undefined : words("settings.environment.overview.projectRequired")
            }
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
                <Button variant="link" onClick={onClose}>
                  {words("cancel")}
                </Button>
              </ActionListItem>
            </ActionListGroup>
          </ActionList>
        </Form>
      </CardBody>
    </>
  );
};
