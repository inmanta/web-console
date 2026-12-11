import React from "react";
import {
  Alert,
  Content,
  DataList,
  DataListCell,
  DataListItem,
  DataListItemCells,
  DataListItemRow,
  Flex,
  FlexItem,
  Stack,
} from "@patternfly/react-core";
import { ArrowRightIcon } from "@patternfly/react-icons";
import { EnvironmentSettings, words } from "@inmanta/web-console-core";
import { formatSettingValue, getSettingLabel } from "../helpers";

interface Props {
  unsavedInfos: EnvironmentSettings.InputInfo[];
}

/**
 * The content of the review dialog: a row per unsaved change with the saved value struck through
 * and the draft value, followed by a warning when saving restarts the agents.
 *
 * @props {Props} props - The props of the component.
 *  @prop {InputInfo[]} unsavedInfos - The settings with an unsaved change.
 * @returns {React.FC<Props>} The list of changes.
 */
export const ReviewChanges: React.FC<Props> = ({ unsavedInfos }) => (
  <Stack hasGutter>
    <DataList aria-label={words("settings.configuration.review.title")} isCompact>
      {unsavedInfos.map((info) => (
        <DataListItem key={info.name} aria-labelledby={`review-${info.name}`}>
          <DataListItemRow>
            <DataListItemCells
              dataListCells={[
                <DataListCell key="setting">
                  <Content component="p" id={`review-${info.name}`}>
                    {getSettingLabel(info.name)}
                  </Content>
                  <Content component="small">{info.name}</Content>
                </DataListCell>,
                <DataListCell key="change" alignRight>
                  <Flex
                    spaceItems={{ default: "spaceItemsSm" }}
                    alignItems={{ default: "alignItemsCenter" }}
                    justifyContent={{ default: "justifyContentFlexEnd" }}
                  >
                    <FlexItem>
                      <del>{formatSettingValue(info.savedValue)}</del>
                    </FlexItem>
                    <ArrowRightIcon title={words("settings.configuration.review.changedTo")} />
                    <FlexItem>{formatSettingValue(info.value)}</FlexItem>
                  </Flex>
                </DataListCell>,
              ]}
            />
          </DataListItemRow>
        </DataListItem>
      ))}
    </DataList>
    {unsavedInfos.some((info) => info.agent_restart) && (
      <Alert
        variant="warning"
        isInline
        isPlain
        title={words("settings.configuration.review.warning.agentRestart")}
      />
    )}
  </Stack>
);
