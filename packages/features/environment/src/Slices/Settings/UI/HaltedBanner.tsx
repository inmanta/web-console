import React, { useContext } from "react";
import { Alert, AlertActionLink, PageSection } from "@patternfly/react-core";
import { words } from "@inmanta/web-console-core";
import { DependencyContext } from "@inmanta/web-console-core/Dependency";
import {
  useGetEnvironmentDetails,
  useHaltOrResumeEnvironment,
} from "@inmanta/web-console-core/Queries/Slices/Environment";
import { useHaltOrResumeModal } from "@inmanta/web-console-ui/Utils/useHaltOrResumeModal";

/**
 * A warning above the Settings page title while the environment is halted, with a button to
 * resume it. Shows nothing while the environment runs or its details are loading.
 *
 * @returns {React.FC} The halted banner, or nothing.
 */
export const HaltedBanner: React.FC = () => {
  const { environmentHandler } = useContext(DependencyContext);
  const { data } = useGetEnvironmentDetails().useOneTime(environmentHandler.useId());
  const haltOrResumeEnvironment = useHaltOrResumeEnvironment();
  const triggerHaltOrResumeModal = useHaltOrResumeModal(haltOrResumeEnvironment);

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
          <AlertActionLink onClick={() => triggerHaltOrResumeModal("resume")}>
            {words("settings.environment.operations.resume")}
          </AlertActionLink>
        }
      >
        {words("settings.haltedBanner.description")}
      </Alert>
    </PageSection>
  );
};
