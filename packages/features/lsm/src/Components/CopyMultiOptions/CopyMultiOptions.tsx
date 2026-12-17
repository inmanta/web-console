import React, { useState } from "react";
import {
  Dropdown,
  DropdownItem,
  DropdownList,
  Icon,
  MenuToggle,
  MenuToggleElement,
  Tooltip,
} from "@patternfly/react-core";
import { CopyIcon } from "@patternfly/react-icons";
import copy from "copy-to-clipboard";
import { words } from "@inmanta/web-console-core";
import { RowHoverReveal } from "@inmanta/web-console-ui/Components/RowHoverReveal";

interface Props {
  text?: string;
  options: string[];
  tooltipContent?: string;
  isDisabled?: boolean;
}

/**
 * Component that allows to copy one of the provided options to clipboard. Inside a row (see
 * RowHoverReveal) the button stays hidden until that row is hovered.
 *
 * @param {Props} props - The props for the CopyMultiOptions component.
 *  @prop {string} text - The text to display on the button.
 *  @prop {string[]} options - The list of options to copy.
 *  @prop {string} [tooltipContent] - The tooltip content. Default is "Copy".
 *  @prop {boolean} [isDisabled] - Whether the button is disabled. Default is false.
 *
 * @returns {React.ReactElement} The CopyMultiOptions component.
 */
export const CopyMultiOptions: React.FC<Props> = ({
  options,
  tooltipContent,
  isDisabled,
  text = "",
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const tooltipText = copied ? words("copy.feedback") : tooltipContent || words("copy");

  const onToggleClick = (event: React.MouseEvent) => {
    event.stopPropagation();
    setIsOpen(!isOpen);
  };

  const onSelect = (
    event: React.MouseEvent<Element, MouseEvent> | undefined,
    value: string | number | undefined
  ) => {
    event?.stopPropagation();
    copy(String(value));
    setCopied(true);
    setTimeout(() => {
      setCopied(false);
      setIsOpen(false);
    }, 1000);
  };

  const toggle = (toggleRef: React.Ref<MenuToggleElement>) => (
    <MenuToggle
      onClick={onToggleClick}
      isDisabled={isDisabled}
      ref={toggleRef}
      variant="plain"
      size="sm"
      isExpanded={isOpen}
      aria-label="Copy to clipboard"
      icon={
        <Icon>
          <CopyIcon style={{ color: "var(--pf-t--global--icon--color--subtle)" }} />
        </Icon>
      }
    >
      {text}
    </MenuToggle>
  );

  return (
    <RowHoverReveal>
      <Dropdown
        isOpen={isOpen}
        onSelect={onSelect}
        toggle={toggle}
        onOpenChange={(isOpen: boolean) => setIsOpen(isOpen)}
      >
        <DropdownList>
          {options.map((value, index) => (
            <Tooltip key={index} content={<div>{tooltipText}</div>} position="right">
              <DropdownItem value={value}>{value}</DropdownItem>
            </Tooltip>
          ))}
        </DropdownList>
      </Dropdown>
    </RowHoverReveal>
  );
};
