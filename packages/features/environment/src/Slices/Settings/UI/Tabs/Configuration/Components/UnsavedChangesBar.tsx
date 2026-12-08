import React, { useContext } from "react";
import { Button, Flex, FlexItem, ModalVariant } from "@patternfly/react-core";
import styled from "styled-components";
import { EnvironmentSettings, words } from "@inmanta/web-console-core";
import { DependencyContext } from "@inmanta/web-console-core/Dependency";
import { ModalContext } from "@inmanta/web-console-core/Dependency/ModalContext";
import { ReviewChanges } from "./ReviewChanges";

interface Props {
  unsavedInfos: EnvironmentSettings.InputInfo[];
  hasInvalidValues: boolean;
  isSaving: boolean;
  onDiscard: () => void;
  onSave: () => void;
}

/**
 * A dark bar that floats at the bottom center of the page while there are unsaved changes, with
 * Discard and Review & save. Review & save opens a dialog that lists the changes and saves them.
 *
 * @props {Props} props - The props of the component.
 *  @prop {InputInfo[]} unsavedInfos - The settings with an unsaved change.
 *  @prop {boolean} hasInvalidValues - Whether a draft value can't be saved, which disables saving.
 *  @prop {boolean} isSaving - Whether the unsaved changes are being saved, which shows a spinner
 *    on Review & save.
 *  @prop {function} onDiscard - Sets every draft value back to its saved value.
 *  @prop {function} onSave - Saves the unsaved changes.
 * @returns {React.FC<Props>} The bar.
 */
export const UnsavedChangesBar: React.FC<Props> = ({
  unsavedInfos,
  hasInvalidValues,
  isSaving,
  onDiscard,
  onSave,
}) => {
  const { triggerModal, closeModal } = useContext(ModalContext);
  const { environmentHandler } = useContext(DependencyContext);
  const environment = environmentHandler.useSelected();

  const openReview = () => {
    triggerModal({
      title: words("settings.configuration.review.title"),
      description:
        environment === undefined
          ? undefined
          : words("settings.configuration.review.description")(environment.name),
      variant: ModalVariant.medium,
      content: <ReviewChanges unsavedInfos={unsavedInfos} />,
      actions: (
        <>
          <Button
            variant="primary"
            onClick={() => {
              closeModal();
              onSave();
            }}
          >
            {words("settings.configuration.review.save")(unsavedInfos.length)}
          </Button>
          <Button variant="link" onClick={closeModal}>
            {words("settings.configuration.review.back")}
          </Button>
        </>
      ),
    });
  };

  return (
    <BarPosition>
      <Bar
        role="region"
        aria-label={words("settings.configuration.unsavedChanges")(unsavedInfos.length)}
        alignItems={{ default: "alignItemsCenter" }}
        spaceItems={{ default: "spaceItemsMd" }}
      >
        <BarText>{words("settings.configuration.unsavedChanges")(unsavedInfos.length)}</BarText>
        {hasInvalidValues && (
          <FlexItem>{words("settings.configuration.unsavedChanges.invalid")}</FlexItem>
        )}
        <DiscardButton variant="secondary" onClick={onDiscard} isDisabled={isSaving}>
          {words("settings.configuration.unsavedChanges.discard")}
        </DiscardButton>
        <Button
          variant="primary"
          onClick={openReview}
          isDisabled={hasInvalidValues || isSaving}
          isLoading={isSaving}
        >
          {words("settings.configuration.unsavedChanges.review")}
        </Button>
      </Bar>
    </BarPosition>
  );
};

const BarPosition = styled.div`
  position: sticky;
  bottom: var(--pf-t--global--spacer--md);
  z-index: var(--pf-t--global--z-index--sm);
  display: flex;
  justify-content: center;
  margin-block-start: var(--pf-t--global--spacer--md);
`;

const Bar = styled(Flex)`
  padding-block: var(--pf-t--global--spacer--sm);
  padding-inline: var(--pf-t--global--spacer--lg) var(--pf-t--global--spacer--sm);
  border-radius: var(--pf-t--global--border--radius--pill);
  background-color: var(--pf-t--global--background--color--inverse--default);
  color: var(--pf-t--global--text--color--inverse);
  box-shadow: var(--pf-t--global--box-shadow--lg);
`;

/**
 * The secondary button variables are PatternFly 6 internals; they make Discard readable on the
 * dark background. The doubled selector outranks PatternFly's own button class.
 */
const DiscardButton = styled(Button)`
  && {
    --pf-v6-c-button--m-secondary--Color: var(--pf-t--global--text--color--inverse);
    --pf-v6-c-button--m-secondary--BorderColor: var(--pf-t--global--text--color--inverse);
    --pf-v6-c-button--m-secondary--hover--Color: var(--pf-t--global--text--color--inverse);
    --pf-v6-c-button--m-secondary--hover--BorderColor: var(--pf-t--global--text--color--inverse);
  }
`;

const BarText = styled(FlexItem)`
  font-weight: var(--pf-t--global--font--weight--body--bold);
`;
