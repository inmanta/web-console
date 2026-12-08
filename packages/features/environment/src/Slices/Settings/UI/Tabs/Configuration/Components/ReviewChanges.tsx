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
import { formatSettingValue, getSaveWarnings, getSettingLabel } from "../helpers";

interface Props {
  unsavedInfos: EnvironmentSettings.InputInfo[];
}

/**
 * The content of the review dialog: a row per unsaved change with the saved value struck through
 * and the draft value, followed by the warnings that apply to these changes.
 *
 * @props {Props} props - The props of the component.
 *  @prop {InputInfo[]} unsavedInfos - The settings with an unsaved change.
 * @returns {React.FC<Props>} The list of changes and warnings.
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
                      <del>{formatSettingValue(info, info.savedValue)}</del>
                    </FlexItem>
                    <ArrowRightIcon title={words("settings.configuration.review.changedTo")} />
                    <FlexItem>{formatSettingValue(info, info.value)}</FlexItem>
                  </Flex>
                </DataListCell>,
              ]}
            />
          </DataListItemRow>
        </DataListItem>
      ))}
    </DataList>
    {getSaveWarnings(unsavedInfos).map((warning) => (
      <Alert key={warning} variant="warning" isInline isPlain title={warning} />
    ))}
  </Stack>
);
