import React from "react";
import { Content, Flex, FlexItem, Truncate } from "@patternfly/react-core";
import { AngleRightIcon, KeyIcon } from "@patternfly/react-icons";
import { Td, Tr } from "@patternfly/react-table";
import styled from "styled-components";
import { words } from "@inmanta/web-console-core";
import { getAttributeListItemType } from "./helpers";
import { ATTRIBUTE_PATH_SEPARATOR } from "./types";
import type { AttributeListItem } from "./types";

interface Props {
  ref?: React.Ref<HTMLTableRowElement>;
  item: AttributeListItem;
  isSelected: boolean;
  isParentPathVisible: boolean;
  onClick: () => void;
}

/**
 * One item in the attribute list: its name and its type, with a key icon before the name of a key
 * attribute, and for an embedded entity an angle that shows it opens. The name and type share one
 * cell, so the type gets all the width its own row's name leaves. When both don't fit, the type is
 * truncated first, then the name, and they show in full on hover. Only the selected row is a tab
 * stop, so Tab leaves the list in one step.
 *
 * @props {Props} props - The component props
 *  @prop {React.Ref<HTMLTableRowElement>} [ref] - The row element, used to move the focus to it
 *  @prop {AttributeListItem} item - The attribute, embedded entity or inter-service relation
 *  @prop {boolean} isSelected - Whether the item shows in the detail panel
 *  @prop {boolean} isParentPathVisible - Whether the embedded entities the item sits in show below its name
 *  @prop {() => void} onClick - Called when the row is clicked
 *
 * @returns {React.FC<Props>} The attribute list row
 */
export const AttributeListRow: React.FC<Props> = ({
  ref,
  item,
  isSelected,
  isParentPathVisible,
  onClick,
}) => (
  <SelectableTr
    ref={ref}
    isClickable
    isRowSelected={isSelected}
    onRowClick={onClick}
    aria-selected={isSelected}
    tabIndex={isSelected ? 0 : -1}
  >
    <Td>
      <Flex
        justifyContent={{ default: "justifyContentSpaceBetween" }}
        flexWrap={{ default: "nowrap" }}
      >
        <Flex direction={{ default: "column" }} gap={{ default: "gapNone" }}>
          <Flex flexWrap={{ default: "nowrap" }} gap={{ default: "gapSm" }}>
            {item.kind === "Attribute" && item.isKeyAttribute && (
              <FlexItem flex={{ default: "flexNone" }}>
                <KeyIcon title={words("catalog.attributes.keyAttribute")} />
              </FlexItem>
            )}
            <Truncate content={item.model.name} tabIndex={-1} data-testid="attribute-name" />
          </Flex>
          {isParentPathVisible && item.parentPath !== "" && (
            <Content component="small">
              <Truncate
                content={words("catalog.attributes.filter.parentPath")(
                  item.parentPath.split(ATTRIBUTE_PATH_SEPARATOR)
                )}
                tabIndex={-1}
              />
            </Content>
          )}
        </Flex>
        <TypeFlex
          alignItems={{ default: "alignItemsCenter" }}
          flexWrap={{ default: "nowrap" }}
          gap={{ default: "gapSm" }}
        >
          <Truncate content={getAttributeListItemType(item)} tabIndex={-1} />
          {item.kind === "EmbeddedEntity" && (
            <FlexItem flex={{ default: "flexNone" }}>
              <AngleRightIcon />
            </FlexItem>
          )}
        </TypeFlex>
      </Flex>
    </Td>
  </SelectableTr>
);

/**
 * A row that is brand colored with an accent at its start while selected. PatternFly's own selected
 * row is gray, which is hard to tell from the gray form tab headers in the list.
 */
const SelectableTr = styled(Tr)`
  &&[aria-selected="true"] {
    background-color: var(--pf-t--global--color--brand--subtle--default);
    box-shadow: inset var(--pf-t--global--border--width--extra-strong) 0 0
      var(--pf-t--global--border--color--brand--default);
  }
`;

/**
 * Subtle text, aligned right, that shrinks to its minimum width before the name next to it does.
 * `Truncate` has a minimum width, so a short type also needs `text-align` to reach the right edge.
 */
const TypeFlex = styled(Flex)`
  flex-shrink: 1000;
  color: var(--pf-t--global--text--color--subtle);
  text-align: end;
`;
