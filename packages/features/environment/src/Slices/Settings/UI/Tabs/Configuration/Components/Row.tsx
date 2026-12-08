import React from "react";
import {
  CardBody,
  Content,
  Flex,
  Grid,
  GridItem,
  HelperText,
  HelperTextItem,
  Label,
  Stack,
  Title,
} from "@patternfly/react-core";
import styled from "styled-components";
import { EnvironmentSettings, words } from "@inmanta/web-console-core";
import {
  formatSettingValue,
  getSettingLabel,
  getSettingLabelId,
  isChangedFromDefault,
  isModified,
  needsCaution,
} from "../helpers";
import { ProtectedMessage } from "./ProtectedMessage";
import { SettingDoc } from "./SettingDoc";
import { ValueWithAction } from "./ValueWithAction";

interface Props {
  info: EnvironmentSettings.InputInfo;
  validationError: string | null;
  hint: string | null;
  warning: string | null;
  isDisabled: boolean;
}

/**
 * A row of an environment setting in its category card: its readable label, name and doc next to
 * its input. Under the input it shows the validation error or hint and the warning of the draft
 * value. A setting with an unsaved change shows its saved value with Undo; a saved setting that
 * differs from the default shows the default with Reset to default.
 *
 * @props {Props} props - The props of the component.
 *  @prop {InputInfo} info - The setting, with its draft value and handlers.
 *  @prop {string | null} validationError - Why the draft value can't be saved, or null.
 *  @prop {string | null} hint - A short explanation of the draft value, or null.
 *  @prop {string | null} warning - A warning about the draft value, or null.
 *  @prop {boolean} isDisabled - Whether the setting can't be edited, which also disables Undo and
 *    Reset to default.
 *  @prop {ReactNode} children - The input of the setting.
 * @returns {React.FC<Props>} The setting row.
 */
export const Row: React.FC<React.PropsWithChildren<Props>> = ({
  info,
  validationError,
  hint,
  warning,
  isDisabled,
  children,
}) => {
  const labelId = getSettingLabelId(info.name);
  const { hasUnsavedChange } = info;

  return (
    <RowBody role="group" aria-labelledby={labelId} $hasUnsavedChange={hasUnsavedChange}>
      <Grid hasGutter>
        <GridItem md={7}>
          <Stack>
            <Flex
              spaceItems={{ default: "spaceItemsSm" }}
              alignItems={{ default: "alignItemsCenter" }}
            >
              <Title headingLevel="h3" size="md" id={labelId}>
                {getSettingLabel(info.name)}
              </Title>
              {hasUnsavedChange && (
                <Label isCompact status="info">
                  {words("settings.configuration.label.unsaved")}
                </Label>
              )}
              {!hasUnsavedChange && isModified(info) && (
                <Label isCompact color="blue">
                  {words("settings.configuration.label.modified")}
                </Label>
              )}
              {info.agent_restart && (
                <Label isCompact color="yellow">
                  {words("settings.configuration.label.agentRestart")}
                </Label>
              )}
              {needsCaution(info.name) && (
                <Label isCompact color="yellow">
                  {words("settings.configuration.label.caution")}
                </Label>
              )}
            </Flex>
            <Content component="small">{info.name}</Content>
            <SettingDoc name={info.name} doc={info.doc} labelId={labelId} />
            <ProtectedMessage info={info} />
          </Stack>
        </GridItem>
        <GridItem md={5}>
          <Stack hasGutter>
            {children}
            {(validationError !== null || hint !== null || warning !== null) && (
              <HelperText>
                {validationError !== null && (
                  <HelperTextItem variant="error">{validationError}</HelperTextItem>
                )}
                {validationError === null && hint !== null && (
                  <HelperTextItem>{hint}</HelperTextItem>
                )}
                {warning !== null && <HelperTextItem variant="warning">{warning}</HelperTextItem>}
              </HelperText>
            )}
            {hasUnsavedChange && (
              <ValueWithAction
                label={words("settings.configuration.savedValue")}
                value={formatSettingValue(info, info.savedValue)}
                actionText={words("settings.configuration.undo")}
                onAction={info.undo}
                isActionDisabled={isDisabled}
              />
            )}
            {!hasUnsavedChange && isChangedFromDefault(info) && (
              <ValueWithAction
                label={words("settings.configuration.default")}
                value={formatSettingValue(info, info.default)}
                actionText={words("settings.configuration.resetToDefault")}
                onAction={info.reset}
                isActionDisabled={isDisabled}
              />
            )}
          </Stack>
        </GridItem>
      </Grid>
    </RowBody>
  );
};

/**
 * The card body of a setting row. A row with an unsaved change gets the subtle brand background,
 * which CardBody has no prop for.
 */
const RowBody = styled(CardBody)<{ $hasUnsavedChange: boolean }>`
  background-color: ${({ $hasUnsavedChange }) =>
    $hasUnsavedChange ? "var(--pf-t--global--color--brand--subtle--default)" : "transparent"};
`;
