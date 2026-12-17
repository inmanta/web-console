import React from "react";
import { Button, Tooltip } from "@patternfly/react-core";
import { StopIcon } from "@patternfly/react-icons";
import { words } from "@inmanta/web-console-core";
import { useHaltOrResumeEnvironment } from "@inmanta/web-console-core/Queries/Slices/Environment";

/**
 * `HaltButton` is a React functional component that renders a button with a tooltip.
 *
 * @returns {React.FC} A button with a tooltip that asks to confirm halting the environment.
 */
export const HaltButton: React.FC = () => {
  const triggerHaltOrResume = useHaltOrResumeEnvironment();

  return (
    <>
      <Tooltip content={<div>{words("environment.halt.button.tooltip")}</div>} position="right">
        <Button
          variant="stateful"
          state="attention"
          icon={<StopIcon />}
          onClick={() => triggerHaltOrResume("halt")}
        >
          {words("environment.halt.button")}
        </Button>
      </Tooltip>
    </>
  );
};
