import React, { useRef } from "react";
import { Bullseye, Button, Flex, FlexItem, Popover } from "@patternfly/react-core";
import { Resource, words } from "@inmanta/web-console-core";
import { BlinkingDot } from "@inmanta/web-console-ui/Components/BlinkingDot";
import { statusGroupIcons } from "@inmanta/web-console-ui/Components/CompoundResourceStatus";
import { ResourceStateInfo } from "./ResourceStateInfo";

const COMPOUND_STATE_KEYS: (keyof Resource.CompoundStateSummary)[] = [
  "blocked",
  "compliance",
  "lastHandlerRun",
];

interface Props {
  status: Resource.ResourceState;
  requiresLength: number;
}

/**
 * The state of a resource as one icon per compound state, with a blinking dot while it deploys.
 * Clicking the icons opens a popover with the state spelled out. An orphan's icons are grey.
 *
 * @props {Props} props - The props of the component.
 *  @prop {Resource.ResourceState} status - The state of the resource.
 *  @prop {number} requiresLength - The number of resources this resource requires.
 *
 * @returns {React.FC<Props>} The state icons.
 */
export const ResourceStateIcons: React.FC<Props> = ({ status, requiresLength }) => {
  const buttonRef = useRef<HTMLButtonElement>(null);

  return (
    <Flex
      gap={{ default: "gapNone" }}
      flexWrap={{ default: "nowrap" }}
      alignItems={{ default: "alignItemsCenter" }}
      justifyContent={{ default: "justifyContentFlexEnd" }}
      style={{ height: "100%" }}
    >
      <Bullseye style={{ width: "20px" }}>
        {status.isDeploying && <BlinkingDot $size={10} />}
      </Bullseye>

      <Button ref={buttonRef} variant="plain" aria-label={words("resources.button.statusDetails")}>
        <Flex
          gap={{ default: "gapMd" }}
          flexWrap={{ default: "nowrap" }}
          alignItems={{ default: "alignItemsCenter" }}
        >
          {COMPOUND_STATE_KEYS.map((key) => (
            <FlexItem key={key} style={{ display: "inline-flex" }}>
              {statusGroupIcons[key]({
                state: status[key],
                variant: status.isOrphan ? "default" : "state",
              })}
            </FlexItem>
          ))}
        </Flex>
        <Popover
          triggerRef={buttonRef}
          triggerAction="click"
          aria-label="Clickable popover"
          position="left"
          headerContent={words("resources.popover.title")}
          bodyContent={<ResourceStateInfo status={status} requiresLength={requiresLength} />}
          distance={status.isDeploying ? 30 : 20}
        />
      </Button>
    </Flex>
  );
};
