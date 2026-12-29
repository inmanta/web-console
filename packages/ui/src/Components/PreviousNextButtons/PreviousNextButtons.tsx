import React from "react";
import { Button, Flex } from "@patternfly/react-core";
import { AngleLeftIcon, AngleRightIcon } from "@patternfly/react-icons";
import { words } from "@inmanta/web-console-core";

interface Props {
  onPrevious: (() => void) | null;
  onNext: (() => void) | null;
}

/**
 * The "Previous" and "Next" links to step through a list from the details of one of its items. A
 * link without an item to go to is disabled.
 *
 * @props {Props} props - The component props
 *  @prop {(() => void) | null} onPrevious - Goes to the previous item, null when there is none
 *  @prop {(() => void) | null} onNext - Goes to the next item, null when there is none
 *
 * @returns {React.FC<Props>} The two buttons
 */
export const PreviousNextButtons: React.FC<Props> = ({ onPrevious, onNext }) => (
  <Flex gap={{ default: "gapMd" }} flexWrap={{ default: "nowrap" }}>
    <Button
      variant="link"
      isInline
      icon={<AngleLeftIcon />}
      isAriaDisabled={onPrevious === null}
      onClick={() => onPrevious?.()}
    >
      {words("previous")}
    </Button>
    <Button
      variant="link"
      isInline
      icon={<AngleRightIcon />}
      iconPosition="end"
      isAriaDisabled={onNext === null}
      onClick={() => onNext?.()}
    >
      {words("next")}
    </Button>
  </Flex>
);
