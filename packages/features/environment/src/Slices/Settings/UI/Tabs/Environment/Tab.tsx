import React, { useContext } from "react";
import { Grid, GridItem, Stack } from "@patternfly/react-core";
import { FlatEnvironment, ProjectModel } from "@inmanta/web-console-core";
import { DependencyContext } from "@inmanta/web-console-core/Dependency";
import { useGetEnvironmentDetails } from "@inmanta/web-console-core/Queries/Slices/Environment";
import { useGetProjects } from "@inmanta/web-console-core/Queries/Slices/Project";
import { ErrorView } from "@inmanta/web-console-ui/Components/ErrorView";
import { LoadingView } from "@inmanta/web-console-ui/Components/LoadingView";
import {
  Actions,
  IdentifiersCard,
  OperationsCard,
  OverviewCard,
  RepositoryCard,
} from "./Components";

/**
 * The Environment tab of the Settings page: the Overview and Model repository cards and the
 * clear and delete actions, next to a column with the Operations and Identifiers cards. It shows
 * a loading or error view until the environment and the projects are loaded.
 *
 * @returns {React.FC} The Environment tab.
 */
export const Tab: React.FC = () => {
  const { environmentHandler } = useContext(DependencyContext);
  const projectsData = useGetProjects().useOneTime();
  const envDetailsData = useGetEnvironmentDetails().useOneTime(environmentHandler.useId());
  const failedQuery = [envDetailsData, projectsData].find((query) => query.isError);

  if (failedQuery) {
    return (
      <ErrorView
        message={failedQuery.error?.message ?? ""}
        retry={failedQuery.refetch}
        ariaLabel="EnvironmentDetails-Error"
      />
    );
  }

  if (envDetailsData.isSuccess && projectsData.isSuccess) {
    const environment = addProjectName(envDetailsData.data, projectsData.data);

    return (
      <Grid hasGutter>
        <GridItem lg={8}>
          <Stack hasGutter>
            <OverviewCard environment={environment} projects={projectsData.data} />
            <RepositoryCard environment={environment} />
            <Actions environment={environment} />
          </Stack>
        </GridItem>
        <GridItem lg={4}>
          <Stack hasGutter>
            <OperationsCard isHalted={environment.halted} />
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
