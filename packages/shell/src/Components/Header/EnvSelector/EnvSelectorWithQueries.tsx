import React, { useContext } from "react";
import { useLocation, useNavigate } from "react-router";
import { DependencyContext } from "@inmanta/web-console-core/Dependency";
import { useGetEnvironments } from "@inmanta/web-console-core/Queries/Slices/Environment";
import { useGetProjects } from "@inmanta/web-console-core/Queries/Slices/Project";
import { EnvSelectorWithData } from "./EnvSelectorWithData";
import { EnvironmentSelectorItem } from "./EnvSelectorWrapper";

/**
 * The environment selector of the header: it fetches the environments and the projects for
 * `EnvSelectorWithData` and switches to the environment the user selects.
 */
export const EnvSelectorWithQueries: React.FC = () => {
  const { environmentHandler, routeManager } = useContext(DependencyContext);
  const location = useLocation();
  const navigate = useNavigate();
  const selected = environmentHandler.useSelected();

  const hasDetails = true;
  const environments = useGetEnvironments().useOneTime(hasDetails);
  const projects = useGetProjects().useOneTime();

  const onSelectEnvironment = (item: EnvironmentSelectorItem) => {
    if (selected) {
      environmentHandler.set(navigate, location, item.environmentId);

      return;
    }

    const newLocation = {
      ...location,
      pathname: routeManager.getUrl("Dashboard", undefined),
    };

    environmentHandler.set(navigate, newLocation, item.environmentId);
  };

  return (
    <EnvSelectorWithData
      environments={environments}
      projects={projects}
      onSelectEnvironment={onSelectEnvironment}
      selectedEnvironment={selected}
    />
  );
};
