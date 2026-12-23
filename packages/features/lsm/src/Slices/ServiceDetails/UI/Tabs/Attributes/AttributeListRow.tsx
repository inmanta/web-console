import React from "react";
import { Flex, Truncate } from "@patternfly/react-core";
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
 * shows it opens. A name or type that doesn't fit is truncated and shows in full on hover. Only
 * the selected row is a tab stop, so Tab leaves the list in one step.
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
    <Td width={60}>
      <Truncate content={item.model.name} tabIndex={-1} />
    </Td>
    <Td>
      <TypeFlex
        justifyContent={{ default: "justifyContentFlexEnd" }}
        alignItems={{ default: "alignItemsCenter" }}
        flexWrap={{ default: "nowrap" }}
        gap={{ default: "gapSm" }}
      >
        <Truncate content={getAttributeListItemType(item)} tabIndex={-1} />
        {item.kind === "EmbeddedEntity" && <AngleRightIcon />}
      </TypeFlex>
    </Td>
  </Tr>
);

/**
 * Subtle text, aligned right. `Truncate` has a minimum width, so a short type also needs
 * `text-align` to reach the right edge.
 */
const TypeFlex = styled(Flex)`
  color: var(--pf-t--global--text--color--subtle);
  text-align: end;
`;
