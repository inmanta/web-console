import React, { useContext } from "react";
import { DropdownGroup, DropdownItem, Menu, MenuContent, MenuList } from "@patternfly/react-core";
import styled, { css } from "styled-components";
import { ParsedNumber, words } from "@inmanta/web-console-core";
import { ModalContext } from "@inmanta/web-console-core/Dependency/ModalContext";
import { StateTarget } from "@inmanta/web-console-feature-lsm/Common/StateUtils";
import { DynamicFAIcon } from "@inmanta/web-console-ui/Components/FaIcon";
import { StateTransferModalContent } from "./StateTransferModalContent";
import { iconColorFor } from "./iconColorFor";

interface Props {
  /** The id of the instance. */
  instanceId: string;

  /** The name of the service entity of the instance. */
  serviceName: string;

  /** The current version of the instance. */
  version: ParsedNumber;

  targets: StateTarget[];

  /** Targets whose transfer carries `web_advanced_state`. Listed in a flyout menu next to an
   * "Advanced" item instead of in the primary "Set state" group. */
  advancedTargets?: StateTarget[];

  /** The identity shown to the user: the service identity attribute value, or the id when the service has none. */
  displayIdentity: string;

  /** Called when the confirmation modal opens, e.g. to collapse the dropdown the action is in. */
  onModalOpen?: () => void;
}

/**
 * The StateTransfer Component
 *
 * @props {Props} props - The props of the components
 *  @prop {StateTarget[]} targets - a list of available target states, paired with the transfer that produces each one
 *  @prop {StateTarget[]} [advancedTargets] - targets listed in the "Advanced" flyout menu
 *  @prop {string} instanceId - the id of the instance
 *  @prop {string} serviceName - the service entity type of the instance
 *  @prop {ParsedNumber} version - the current version of the instance
 *  @prop {string} displayIdentity - the identity shown to the user
 *  @prop {function} [onModalOpen] - called when the confirmation modal opens
 * @returns {React.FC<Props>} A React Component displaying the State transfer Dropdown Item
 */
export const StateAction: React.FC<Props> = ({
  instanceId,
  serviceName,
  version,
  displayIdentity,
  targets = [],
  advancedTargets = [],
  onModalOpen,
}) => {
  const { triggerModal } = useContext(ModalContext);

  /**
   * Opens the modal that confirms the transfer to the selected state.
   *
   * @param {StateTarget} stateTarget - the selected target state and its transfer
   */
  const onSelect = (stateTarget: StateTarget) => {
    triggerModal({
      title: words("instanceDetails.stateTransfer.confirmTitle"),
      content: (
        <StateTransferModalContent
          instanceId={instanceId}
          serviceName={serviceName}
          version={version}
          displayIdentity={displayIdentity}
          targetState={stateTarget.target}
          webConfirm={stateTarget.transfer.annotations?.web_confirm}
        />
      ),
      iconVariant: "danger",
    });
    onModalOpen?.();
  };

  /**
   * Renders a single target state as a dropdown item, shared between the
   * primary "Set state" group and the "Advanced" flyout menu.
   *
   * @param {StateTarget} stateTarget - the target state and its transfer
   * @param {number} index - its position, to disambiguate targets sharing the same target state
   */
  const renderTarget = (stateTarget: StateTarget, index: number) => (
    <StyledDropdownItem
      onClick={() => onSelect(stateTarget)}
      key={`${stateTarget.target}-${index}`}
      isDanger={stateTarget.buttonVariant === "danger"}
      $buttonVariant={stateTarget.buttonVariant}
      icon={
        stateTarget.buttonIcon && (
          <DynamicFAIcon
            icon={stateTarget.buttonIcon}
            color={iconColorFor(stateTarget.buttonVariant)}
          />
        )
      }
    >
      {stateTarget.buttonLabel}
    </StyledDropdownItem>
  );

  return (
    <>
      {targets.length > 0 && (
        <DropdownGroup label={words("instanceDetails.setState.label")}>
          {targets.map(renderTarget)}
        </DropdownGroup>
      )}
      {advancedTargets.length > 0 && (
        <DropdownItem
          flyoutMenu={
            <Menu>
              <MenuContent>
                <MenuList>{advancedTargets.map(renderTarget)}</MenuList>
              </MenuContent>
            </Menu>
          }
        >
          {words("instanceDetails.setState.advanced")}
        </DropdownItem>
      )}
    </>
  );
};

/**
 * PatternFly's `isDanger` on DropdownItem already colors the text for `danger`
 * (icon coloring is handled separately, see `iconColorFor`). `warning` has no
 * PatternFly modifier at all, so its text color is set here explicitly - unlike
 * the design mock, which only tints the icon for warning (issue #7093).
 */
const StyledDropdownItem = styled(DropdownItem)<{ $buttonVariant?: string }>`
  ${({ $buttonVariant }) =>
    $buttonVariant === "warning" &&
    css`
      --pf-v6-c-menu__item--Color: var(--pf-t--global--text--color--status--warning--default);
    `}
`;
