import React, { useContext } from "react";
import { useLocation } from "react-router";
import {
  Button,
  ButtonVariant,
  Card,
  CardBody,
  CardHeader,
  CardTitle,
  DescriptionList,
  DescriptionListDescription,
  DescriptionListGroup,
  DescriptionListTerm,
  Divider,
  Flex,
  FlexItem,
  Icon,
} from "@patternfly/react-core";
import { RhUiCheckCircleFillIcon, RhUiWarningFillIcon } from "@patternfly/react-icons";
import { words } from "@inmanta/web-console-core";
import { createSearchWithUrlState } from "@inmanta/web-console-core/Common";
import { DependencyContext } from "@inmanta/web-console-core/Dependency";
import {
  useGetEnvironmentSettings,
  useHaltOrResumeEnvironment,
} from "@inmanta/web-console-core/Queries/Slices/Environment";
import { Link } from "@inmanta/web-console-ui/Components/Link";
import { Spinner } from "@inmanta/web-console-ui/Components/Spinner";
import { getChangedFromDefaultCount } from "../../Configuration/helpers";
import { SettingsFilter } from "../../Configuration/types";
import { TabKey } from "../../types";

interface Props {
  isHalted: boolean;
}

const MODIFIED_SETTINGS_FILTER: SettingsFilter = { shownSettings: "modified" };

/**
 * The Operations card of the Environment tab: whether the environment runs or is halted, with a
 * button to halt or resume it, and how many settings changed from their default, with a link to
 * the modified settings in the Configuration tab. The card loads the settings itself, so a failing
 * settings call only affects that count.
 *
 * @props {Props} props - The props of the component.
 *  @prop {boolean} isHalted - Whether the operations of the environment are halted.
 * @returns {React.FC<Props>} The Operations card.
 */
export const OperationsCard: React.FC<Props> = ({ isHalted }) => {
  const { pathname, search } = useLocation();
  const { environmentHandler } = useContext(DependencyContext);
  const settingsData = useGetEnvironmentSettings(environmentHandler.useId()).useOneTime();
  const triggerHaltOrResume = useHaltOrResumeEnvironment();
  const haltOrResume = isHalted ? "resume" : "halt";

  const renderChangedFromDefault = (): React.ReactNode => {
    if (settingsData.isError) {
      return words("error.general")(settingsData.error.message);
    }

    if (!settingsData.isSuccess) {
      return <Spinner />;
    }

    return words("settings.environment.operations.changedFromDefault")(
      getChangedFromDefaultCount(settingsData.data),
      Object.keys(settingsData.data.definition).length
    );
  };

  return (
    <Card id="settings-operations" component="section" aria-labelledby="settings-operations-title">
      <CardHeader>
        <CardTitle component="h2">{words("settings.environment.operations.title")}</CardTitle>
      </CardHeader>
      <CardBody>
        <Flex
          justifyContent={{ default: "justifyContentSpaceBetween" }}
          alignItems={{ default: "alignItemsCenter" }}
          flexWrap={{ default: "nowrap" }}
        >
          <FlexItem flex={{ default: "flex_1" }}>
            <DescriptionList>
              <DescriptionListGroup>
                <DescriptionListTerm>
                  {words("settings.environment.operations.status")}
                </DescriptionListTerm>
                <DescriptionListDescription>
                  <Flex spaceItems={{ default: "spaceItemsSm" }}>
                    <Icon status={isHalted ? "warning" : "success"}>
                      {isHalted ? <RhUiWarningFillIcon /> : <RhUiCheckCircleFillIcon />}
                    </Icon>
                    <FlexItem>
                      {words(
                        `settings.environment.operations.status.${isHalted ? "halted" : "running"}`
                      )}
                    </FlexItem>
                  </Flex>
                </DescriptionListDescription>
              </DescriptionListGroup>
            </DescriptionList>
          </FlexItem>
          <FlexItem>
            <Button
              variant={isHalted ? "primary" : "danger"}
              onClick={() => triggerHaltOrResume(haltOrResume)}
            >
              {words(`settings.environment.operations.${haltOrResume}`)}
            </Button>
          </FlexItem>
        </Flex>
      </CardBody>
      <Divider />
      <CardBody>
        <Flex
          justifyContent={{ default: "justifyContentSpaceBetween" }}
          alignItems={{ default: "alignItemsCenter" }}
          flexWrap={{ default: "nowrap" }}
        >
          <FlexItem flex={{ default: "flex_1" }}>
            <DescriptionList>
              <DescriptionListGroup>
                <DescriptionListTerm>
                  {words("settings.environment.operations.configuration")}
                </DescriptionListTerm>
                <DescriptionListDescription>
                  {renderChangedFromDefault()}
                </DescriptionListDescription>
              </DescriptionListGroup>
            </DescriptionList>
          </FlexItem>
          <FlexItem>
            <Link
              pathname={pathname}
              search={createSearchWithUrlState(search, "Settings", {
                tab: TabKey.Configuration,
                filter: MODIFIED_SETTINGS_FILTER,
              })}
              buttonVariant={ButtonVariant.link}
              isInline
              fitContent
            >
              {words("settings.environment.operations.review")}
            </Link>
          </FlexItem>
        </Flex>
      </CardBody>
    </Card>
  );
};
