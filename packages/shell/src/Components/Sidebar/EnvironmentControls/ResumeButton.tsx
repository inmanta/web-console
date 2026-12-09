import React from "react";
import { Button, Icon, Tooltip } from "@patternfly/react-core";
import { PlayIcon } from "@patternfly/react-icons";
import { words } from "@inmanta/web-console-core";
import { useHaltOrResumeEnvironment } from "@inmanta/web-console-core/Queries/Slices/Environment";
import { useHaltOrResumeModal } from "@inmanta/web-console-ui/Utils/useHaltOrResumeModal";

/**
 * `ResumeButton` is a React functional component that renders a button with a tooltip.
 *
 * @returns {React.FC} A button with a tooltip that asks to confirm resuming the environment.
 */
export const ResumeButton: React.FC = () => {
  const haltOrResumeEnvironment = useHaltOrResumeEnvironment();
  const triggerHaltOrResumeModal = useHaltOrResumeModal(haltOrResumeEnvironment);

  return (
    <>
      <Tooltip content={<div>{words("environment.resume.tooltip")}</div>} position="right">
        <Button
          icon={
            <Icon status="success">
              <PlayIcon />
            </Icon>
          }
          variant="control"
          onClick={() => triggerHaltOrResumeModal("resume")}
        >
          {words("environment.resume.button")}
        </Button>
      </Tooltip>
    </>
  );
};
