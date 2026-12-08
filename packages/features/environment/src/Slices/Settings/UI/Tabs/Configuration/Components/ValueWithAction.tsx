import React from "react";
import { Button, Content, Flex, FlexItem } from "@patternfly/react-core";

interface Props {
  label: string;
  value: string;
  actionText: string;
  onAction: () => void;
  isActionDisabled: boolean;
}

/**
 * A small line under a setting's input with a labeled value and a link button on the same
 * baseline, such as "Default: 336 hours" with Reset to default.
 *
 * @props {Props} props - The props of the component.
 *  @prop {string} label - The text before the value, such as "Default:".
 *  @prop {string} value - The formatted value.
 *  @prop {string} actionText - The text of the link button.
 *  @prop {function} onAction - Called when the link button is clicked.
 *  @prop {boolean} isActionDisabled - Whether the link button is disabled.
 * @returns {React.FC<Props>} The line.
 */
export const ValueWithAction: React.FC<Props> = ({
  label,
  value,
  actionText,
  onAction,
  isActionDisabled,
}) => (
  <Flex
    spaceItems={{ default: "spaceItemsSm" }}
    alignItems={{ default: "alignItemsBaseline" }}
    flexWrap={{ default: "wrap" }}
  >
    <FlexItem>
      <Content component="small">
        {label} {value}
      </Content>
    </FlexItem>
    <FlexItem>
      <Button variant="link" isInline size="sm" isDisabled={isActionDisabled} onClick={onAction}>
        {actionText}
      </Button>
    </FlexItem>
  </Flex>
);
