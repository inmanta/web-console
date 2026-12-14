import React, { useContext } from "react";
import { useLocation } from "react-router";
import {
  Alert,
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
} from "@patternfly/react-core";
import { RhUiLockIcon } from "@patternfly/react-icons";
import styled from "styled-components";
import { FlatEnvironment, words } from "@inmanta/web-console-core";
import { createSearchWithUrlState } from "@inmanta/web-console-core/Common";
import { DependencyContext } from "@inmanta/web-console-core/Dependency";
import { ModalContext } from "@inmanta/web-console-core/Dependency/ModalContext";
import { useGetEnvironmentSettings } from "@inmanta/web-console-core/Queries/Slices/Environment";
import { Link } from "@inmanta/web-console-ui/Components/Link";
import { SettingsFilter } from "../../Configuration/types";
import { TabKey } from "../../types";
import { DangerZoneAction } from "../types";
import { ConfirmationForm } from "./ConfirmationForm";

interface Props {
  environment: Pick<FlatEnvironment, "id" | "name">;
}

/**
 * The Danger zone card of the Environment tab: clear or delete the environment, each after typing
 * its name in a confirmation dialog. A protected environment can't be cleared or deleted, so the
 * card then disables both buttons and links to the protection setting in the Configuration tab.
 *
 * @props {Props} props - The props of the component.
 *  @prop {Pick<FlatEnvironment, "id" | "name">} environment - The environment to clear or delete.
 * @returns {React.FC<Props>} The Danger zone card.
 */
export const DangerZoneCard: React.FC<Props> = ({ environment }) => {
  const { pathname, search } = useLocation();
  const { triggerModal } = useContext(ModalContext);
  const { environmentHandler } = useContext(DependencyContext);
  const isProtected = environmentHandler.useIsProtectedEnvironment();
  const settingsData = useGetEnvironmentSettings(environmentHandler.useId()).useOneTime();

  const protectionSettingsFilter: SettingsFilter = {
    category: settingsData.data?.definition.protected_environment?.section,
  };

  const openConfirmation = (action: DangerZoneAction): void => {
    triggerModal({
      title: words(`settings.environment.dangerZone.${action}.confirm.title`)(environment.name),
      description: words(`settings.environment.dangerZone.${action}.confirm.description`),
      content: <ConfirmationForm environment={environment} action={action} />,
    });
  };

  const renderActionDescription = (action: DangerZoneAction): React.ReactNode => (
    <DescriptionList>
      <DescriptionListGroup>
        <DescriptionListTerm>
          {words(`settings.environment.dangerZone.${action}.title`)}
        </DescriptionListTerm>
        <DescriptionListDescription>
          {words(`settings.environment.dangerZone.${action}.description`)}
        </DescriptionListDescription>
      </DescriptionListGroup>
    </DescriptionList>
  );

  return (
    <DangerCard
      id="settings-danger-zone"
      component="section"
      aria-labelledby="settings-danger-zone-title"
    >
      <CardHeader>
        <CardTitle component="h2">{words("settings.environment.dangerZone.title")}</CardTitle>
      </CardHeader>
      {isProtected && (
        <CardBody>
          <Alert
            variant="info"
            isInline
            isPlain
            customIcon={<RhUiLockIcon />}
            component="p"
            title={words("settings.environment.dangerZone.protected")}
            actionLinks={
              <Link
                pathname={pathname}
                search={createSearchWithUrlState(search, "Settings", {
                  tab: TabKey.Configuration,
                  filter: protectionSettingsFilter,
                })}
                buttonVariant={ButtonVariant.link}
                isInline
                fitContent
              >
                {words("settings.environment.dangerZone.protectionSettings")}
              </Link>
            }
          />
        </CardBody>
      )}
      <CardBody>
        <Flex
          justifyContent={{ default: "justifyContentSpaceBetween" }}
          alignItems={{ default: "alignItemsCenter" }}
          flexWrap={{ default: "nowrap" }}
        >
          <FlexItem flex={{ default: "flex_1" }}>{renderActionDescription("clear")}</FlexItem>
          <FlexItem>
            <Button
              variant="secondary"
              isDanger
              isDisabled={isProtected}
              onClick={() => openConfirmation("clear")}
            >
              {words("settings.environment.dangerZone.clear.action")}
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
          <FlexItem flex={{ default: "flex_1" }}>{renderActionDescription("delete")}</FlexItem>
          <FlexItem>
            <Button
              variant="danger"
              isDisabled={isProtected}
              onClick={() => openConfirmation("delete")}
            >
              {words("settings.environment.dangerZone.delete.action")}
            </Button>
          </FlexItem>
        </Flex>
      </CardBody>
    </DangerCard>
  );
};

// PatternFly has no danger variant for a card, so this sets the card's own border and title
// colors to the danger tokens. Tied to the PatternFly 6 card variable names.
const DangerCard = styled(Card)`
  --pf-v6-c-card--BorderColor: var(--pf-t--global--border--color--status--danger--default);
  --pf-v6-c-card__title-text--Color: var(--pf-t--global--text--color--status--danger--default);
`;
