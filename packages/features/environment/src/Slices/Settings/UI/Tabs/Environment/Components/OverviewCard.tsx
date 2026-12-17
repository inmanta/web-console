import React, { useContext, useState } from "react";
import {
  Button,
  Card,
  CardHeader,
  Content,
  Flex,
  FlexItem,
  Label,
  Title,
} from "@patternfly/react-core";
import { RhUiEditIcon, RhUiLockIcon } from "@patternfly/react-icons";
import { FlatEnvironment, ProjectModel, words } from "@inmanta/web-console-core";
import { ImageHelper } from "@inmanta/web-console-core/Common";
import { DependencyContext } from "@inmanta/web-console-core/Dependency";
import { EnvironmentIcon } from "@inmanta/web-console-ui/Components/EnvironmentIcon";
import { OverviewEditForm } from "./OverviewEditForm";

interface Props {
  environment: FlatEnvironment;
  projects: ProjectModel[];
}

/**
 * The Overview card of the Environment tab: the icon (or the Inmanta logo), the project, the name
 * (with a Protected label when the environment is protected) and the description. Its Edit button
 * switches the card to the Edit form.
 *
 * @props {Props} props - The props of the component.
 *  @prop {FlatEnvironment} environment - The environment to show and edit.
 *  @prop {ProjectModel[]} projects - The projects the environment can move to.
 * @returns {React.FC<Props>} The Overview card.
 */
export const OverviewCard: React.FC<Props> = ({ environment, projects }) => {
  const { environmentHandler } = useContext(DependencyContext);
  const isProtected = environmentHandler.useIsProtectedEnvironment();
  const [isEditing, setIsEditing] = useState(false);

  return (
    <Card id="settings-overview" component="section" aria-labelledby="settings-overview-title">
      {isEditing ? (
        <OverviewEditForm
          environment={environment}
          projects={projects}
          onClose={() => setIsEditing(false)}
        />
      ) : (
        <CardHeader
          actions={{
            actions: (
              <Button
                variant="secondary"
                icon={<RhUiEditIcon />}
                aria-label={words("settings.environment.overview.edit")}
                onClick={() => setIsEditing(true)}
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
            <EnvironmentIcon
              size="lg"
              isBordered
              icon={environment.icon ? ImageHelper.addDataScheme(environment.icon) : undefined}
            />
            <FlexItem>
              <Content component="small">
                {words("settings.environment.overview.inProject")(environment.projectName)}
              </Content>
              <Flex
                alignItems={{ default: "alignItemsCenter" }}
                spaceItems={{ default: "spaceItemsSm" }}
              >
                <Title headingLevel="h2" size="2xl" id="settings-overview-title">
                  {environment.name}
                </Title>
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
      )}
    </Card>
  );
};
