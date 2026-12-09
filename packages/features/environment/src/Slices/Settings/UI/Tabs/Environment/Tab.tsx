import React, { useContext } from "react";
import { Grid, GridItem, Stack } from "@patternfly/react-core";
import { FlatEnvironment, ProjectModel } from "@inmanta/web-console-core";
import { DependencyContext } from "@inmanta/web-console-core/Dependency";
import {
  useGetEnvironmentDetails,
  useGetEnvironmentSettings,
} from "@inmanta/web-console-core/Queries/Slices/Environment";
import { useGetProjects } from "@inmanta/web-console-core/Queries/Slices/Project";
import { ErrorView } from "@inmanta/web-console-ui/Components/ErrorView";
import { LoadingView } from "@inmanta/web-console-ui/Components/LoadingView";
import { getChangedFromDefaultCount } from "../Configuration/helpers";
import { IdentifiersCard, OperationsCard } from "./Components";
import { EnvironmentSettings } from "./EnvironmentSettings";

/**
 * The Environment tab of the Settings page: the editable environment fields next to a column
 * with the Operations and Identifiers cards. It shows a loading or error view until the
 * environment, the projects and the environment settings are loaded.
 *
 * @returns {React.FC} The Environment tab.
 */
export const Tab: React.FC = () => {
  const { environmentHandler } = useContext(DependencyContext);
  const id = environmentHandler.useId();
  const projectsData = useGetProjects().useOneTime();
  const envDetailsData = useGetEnvironmentDetails().useOneTime(id);
  const settingsData = useGetEnvironmentSettings(id).useOneTime();
  const failedQuery = [envDetailsData, projectsData, settingsData].find((query) => query.isError);

  if (failedQuery) {
    return (
      <ErrorView
        message={failedQuery.error?.message ?? ""}
        retry={failedQuery.refetch}
        ariaLabel="EnvironmentDetails-Error"
      />
    );
  }

  if (envDetailsData.isSuccess && projectsData.isSuccess && settingsData.isSuccess) {
    const environment = addProjectName(envDetailsData.data, projectsData.data);

    return (
      <Grid hasGutter>
        <GridItem lg={8}>
          <EnvironmentSettings
            environment={environment}
            projects={projectsData.data}
            aria-label="Environment-Success"
          />
        </GridItem>
        <GridItem lg={4}>
          <Stack hasGutter>
            <OperationsCard
              isHalted={environment.halted}
              changedFromDefaultCount={getChangedFromDefaultCount(settingsData.data)}
              settingCount={Object.keys(settingsData.data.definition).length}
            />
            <IdentifiersCard environment={environment} />
          </Stack>
        </GridItem>
      </Grid>
    );
  }

  return <LoadingView ariaLabel="Environment-Loading" />;
};

const addProjectName = (env: FlatEnvironment, projects: ProjectModel[]): FlatEnvironment => {
  const match = projects.find((p) => p.id === env.project_id);

  if (!match) {
    return { ...env, projectName: "" };
  }

  return { ...env, projectName: match.name };
};
