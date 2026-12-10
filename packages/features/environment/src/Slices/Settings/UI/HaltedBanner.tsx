import React, { useContext } from "react";
import { Alert, AlertActionLink, PageSection } from "@patternfly/react-core";
import { words } from "@inmanta/web-console-core";
import { DependencyContext } from "@inmanta/web-console-core/Dependency";
import {
  useGetEnvironmentDetails,
  useHaltOrResumeEnvironment,
} from "@inmanta/web-console-core/Queries/Slices/Environment";

/**
 * A warning above the Settings page title while the environment is halted, with a button to
 * resume it. Shows nothing while the environment runs or its details are loading.
 *
 * @returns {React.FC} The halted banner, or nothing.
 */
export const HaltedBanner: React.FC = () => {
  const { environmentHandler } = useContext(DependencyContext);
  const { data } = useGetEnvironmentDetails().useOneTime(environmentHandler.useId());
  const triggerHaltOrResume = useHaltOrResumeEnvironment();

  if (!data?.halted) {
    return null;
  }

  return (
    <PageSection hasBodyWrapper={false}>
      <Alert
        variant="warning"
        isInline
        title={words("settings.haltedBanner.title")}
        actionLinks={
          <AlertActionLink onClick={() => triggerHaltOrResume("resume")}>
            {words("settings.environment.operations.resume")}
          </AlertActionLink>
        }
      >
        {words("settings.haltedBanner.description")}
      </Alert>
    </PageSection>
  );
};
