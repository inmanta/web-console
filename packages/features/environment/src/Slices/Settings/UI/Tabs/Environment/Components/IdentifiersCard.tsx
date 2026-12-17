import React from "react";
import {
  Card,
  CardBody,
  CardHeader,
  CardTitle,
  DescriptionList,
  DescriptionListDescription,
  DescriptionListGroup,
  DescriptionListTerm,
} from "@patternfly/react-core";
import { FlatEnvironment, words } from "@inmanta/web-console-core";
import { TextWithCopy } from "@inmanta/web-console-ui/Components/TextWithCopy";

interface Props {
  environment: Pick<FlatEnvironment, "id" | "project_id">;
}

/**
 * The Identifiers card of the Environment tab: the id of the environment and of its project,
 * each with a copy button.
 *
 * @props {Props} props - The props of the component.
 *  @prop {Pick<FlatEnvironment, "id" | "project_id">} environment - The ids of the environment
 *    and its project.
 * @returns {React.FC<Props>} The Identifiers card.
 */
export const IdentifiersCard: React.FC<Props> = ({ environment }) => (
  <Card id="settings-identifiers" component="section" aria-labelledby="settings-identifiers-title">
    <CardHeader>
      <CardTitle component="h2">{words("settings.environment.identifiers.title")}</CardTitle>
    </CardHeader>
    <CardBody>
      <DescriptionList>
        <DescriptionListGroup>
          <DescriptionListTerm>
            {words("settings.environment.identifiers.environmentId")}
          </DescriptionListTerm>
          <DescriptionListDescription>
            <TextWithCopy
              value={environment.id}
              tooltipContent={words("settings.environment.identifiers.copyEnvironmentId")}
            >
              <code>{environment.id}</code>
            </TextWithCopy>
          </DescriptionListDescription>
        </DescriptionListGroup>
        <DescriptionListGroup>
          <DescriptionListTerm>
            {words("settings.environment.identifiers.projectId")}
          </DescriptionListTerm>
          <DescriptionListDescription>
            <TextWithCopy
              value={environment.project_id}
              tooltipContent={words("settings.environment.identifiers.copyProjectId")}
            >
              <code>{environment.project_id}</code>
            </TextWithCopy>
          </DescriptionListDescription>
        </DescriptionListGroup>
      </DescriptionList>
    </CardBody>
  </Card>
);
