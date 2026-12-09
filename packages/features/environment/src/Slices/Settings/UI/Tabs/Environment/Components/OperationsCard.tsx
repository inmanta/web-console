import React from "react";
import { useLocation, useNavigate } from "react-router";
import {
  Button,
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
import { useHaltOrResumeEnvironment } from "@inmanta/web-console-core/Queries/Slices/Environment";
import { useHaltOrResumeModal } from "@inmanta/web-console-ui/Utils/useHaltOrResumeModal";
import { createConfigurationTabPath } from "../../helpers";

interface Props {
  isHalted: boolean;
  changedFromDefaultCount: number;
  settingCount: number;
}

/**
 * The Operations card of the Environment tab: whether the environment runs or is halted, with a
 * button to halt or resume it, and how many settings changed from their default, with a link to
 * the modified settings in the Configuration tab.
 *
 * @props {Props} props - The props of the component.
 *  @prop {boolean} isHalted - Whether the operations of the environment are halted.
 *  @prop {number} changedFromDefaultCount - The number of settings whose saved value differs from
 *    their default.
 *  @prop {number} settingCount - The number of settings of the environment.
 * @returns {React.FC<Props>} The Operations card.
 */
export const OperationsCard: React.FC<Props> = ({
  isHalted,
  changedFromDefaultCount,
  settingCount,
}) => {
  const location = useLocation();
  const navigate = useNavigate();
  const haltOrResumeEnvironment = useHaltOrResumeEnvironment();
  const triggerHaltOrResumeModal = useHaltOrResumeModal(haltOrResumeEnvironment);
  const haltOrResume = isHalted ? "resume" : "halt";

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
              onClick={() => triggerHaltOrResumeModal(haltOrResume)}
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
                  {words("settings.environment.operations.changedFromDefault")(
                    changedFromDefaultCount,
                    settingCount
                  )}
                </DescriptionListDescription>
              </DescriptionListGroup>
            </DescriptionList>
          </FlexItem>
          <FlexItem>
            <Button
              variant="link"
              isInline
              onClick={() =>
                navigate(createConfigurationTabPath(location, { shownSettings: "modified" }))
              }
            >
              {words("settings.environment.operations.review")}
            </Button>
          </FlexItem>
        </Flex>
      </CardBody>
    </Card>
  );
};
