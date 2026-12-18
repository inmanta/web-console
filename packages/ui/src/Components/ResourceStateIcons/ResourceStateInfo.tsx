import React from "react";
import { Flex, FlexItem, Content, Icon, ListItem, List, Popover } from "@patternfly/react-core";
import { UnlinkIcon, ClockIcon, CubesIcon } from "@patternfly/react-icons";
import { Resource, words } from "@inmanta/web-console-core";
import { BlinkingDot } from "@inmanta/web-console-ui/Components/BlinkingDot";
import {
  statusGroupIcons,
  statusMapping,
} from "@inmanta/web-console-ui/Components/CompoundResourceStatus";
import { DateWithTooltip } from "@inmanta/web-console-ui/Components/DateWithTooltip";
import { COMPOUND_STATE_KEYS } from "./types";

const StatusListItem = ({
  compoundStateKey,
  state,
}: {
  compoundStateKey: keyof Resource.CompoundStateSummary;
  state: Resource.ResourceState;
}) => {
  const compoundState = state[compoundStateKey];

  return (
    <ListItem
      icon={
        <Popover
          bodyContent={
            <Content component="p">{words(`resources.status.label.${compoundStateKey}`)}</Content>
          }
          triggerAction="hover"
          position="left"
        >
          {statusGroupIcons[compoundStateKey]({ state: compoundState })}
        </Popover>
      }
      style={{ alignItems: "flex-end" }}
    >
      <Content>{statusMapping[compoundState]}</Content>
    </ListItem>
  );
};

/**
 * When a handler last ran for the resource, or "Never" when none ever did.
 *
 * @props {object} props - The props of the component.
 *  @prop {string | null} [lastHandlerRunAt] - ISO timestamp of the last handler run.
 *
 * @returns {React.FC} The list item with the date of the last deploy.
 */
const LastDeployedItem = ({ lastHandlerRunAt }: { lastHandlerRunAt?: string | null }) => (
  <ListItem
    icon={
      <Icon size="heading_2xl">
        <ClockIcon />
      </Icon>
    }
    style={{ alignItems: "flex-end" }}
  >
    <Content>
      {words("resources.popover.lastDeployed")}
      {lastHandlerRunAt ? (
        <DateWithTooltip timestamp={lastHandlerRunAt} isFull />
      ) : (
        words("resources.popover.neverDeployed")
      )}
    </Content>
  </ListItem>
);

interface Props {
  state: Resource.ResourceState;
  requiresLength: number;
}

/**
 * The state of a resource spelled out: its blocked, compliance and last handler run state, when it
 * last deployed, how many requirements it has and whether it is deploying. An orphan only shows
 * that it is one and when it last deployed.
 *
 * @props {Props} props - The props of the component.
 *  @prop {Resource.ResourceState} state - The state of the resource.
 *  @prop {number} requiresLength - The number of resources this resource requires.
 *
 * @returns {React.FC<Props>} The list of state details.
 */
export const ResourceStateInfo: React.FC<Props> = ({ state, requiresLength }) => {
  if (state.isOrphan) {
    return (
      <List isPlain>
        <ListItem
          icon={
            <Icon size="heading_2xl">
              <UnlinkIcon />
            </Icon>
          }
          style={{ alignItems: "flex-end" }}
        >
          <Content>{words("resources.popover.orphan")}</Content>
        </ListItem>
        <LastDeployedItem lastHandlerRunAt={state.lastHandlerRunAt} />
      </List>
    );
  }

  return (
    <List isPlain>
      {COMPOUND_STATE_KEYS.map((compoundStateKey) => (
        <StatusListItem key={compoundStateKey} compoundStateKey={compoundStateKey} state={state} />
      ))}

      <LastDeployedItem lastHandlerRunAt={state.lastHandlerRunAt} />

      <ListItem
        icon={
          <Icon size="heading_2xl">
            <CubesIcon />
          </Icon>
        }
        style={{ alignItems: "flex-end" }}
      >
        <Content>
          {requiresLength}{" "}
          {requiresLength === 1
            ? words("resources.popover.requirement")
            : words("resources.popover.requirements")}
        </Content>
      </ListItem>

      {state.isDeploying && (
        <Flex alignItems={{ default: "alignItemsCenter" }} gap={{ default: "gapSm" }}>
          <FlexItem style={{ margin: "0px 5px", display: "inline-flex" }}>
            <BlinkingDot $size={10} />
          </FlexItem>
          <Content component="p">{words("resources.popover.deploying")}</Content>
        </Flex>
      )}
    </List>
  );
};
