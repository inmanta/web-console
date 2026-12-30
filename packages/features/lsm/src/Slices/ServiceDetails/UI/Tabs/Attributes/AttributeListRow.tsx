import React from "react";
import { Flex, FlexItem, Truncate } from "@patternfly/react-core";
import { AngleRightIcon } from "@patternfly/react-icons";
import { Td, Tr } from "@patternfly/react-table";
import styled from "styled-components";
import { getAttributeListItemType } from "./helpers";
import type { AttributeListItem } from "./types";

interface Props {
  ref?: React.Ref<HTMLTableRowElement>;
  item: AttributeListItem;
  isSelected: boolean;
  onClick: () => void;
}

/**
 * One item in the attribute list: its name and its type, and for an embedded entity an angle that
 * shows it opens. The name and type share one cell, so the type gets all the width its own row's
 * name leaves. When both don't fit, the type is truncated first, then the name, and they show in
 * full on hover. Only the selected row is a tab stop, so Tab leaves the list in one step.
 *
 * @props {Props} props - The component props
 *  @prop {React.Ref<HTMLTableRowElement>} [ref] - The row element, used to move the focus to it
 *  @prop {AttributeListItem} item - The attribute, embedded entity or inter-service relation
 *  @prop {boolean} isSelected - Whether the item shows in the detail panel
 *  @prop {() => void} onClick - Called when the row is clicked
 *
 * @returns {React.FC<Props>} The attribute list row
 */
export const AttributeListRow: React.FC<Props> = ({ ref, item, isSelected, onClick }) => (
  <Tr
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
        <Truncate content={item.model.name} tabIndex={-1} data-testid="attribute-name" />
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
  </Tr>
);

/**
 * Subtle text, aligned right, that shrinks to its minimum width before the name next to it does.
 * `Truncate` has a minimum width, so a short type also needs `text-align` to reach the right edge.
 */
const TypeFlex = styled(Flex)`
  flex-shrink: 1000;
  color: var(--pf-t--global--text--color--subtle);
  text-align: end;
`;
