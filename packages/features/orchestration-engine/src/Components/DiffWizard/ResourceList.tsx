import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { Badge, Content, Flex, FlexItem, Truncate } from "@patternfly/react-core";
import {
  InnerScrollContainer,
  OuterScrollContainer,
  Table,
  Tbody,
  Td,
  Th,
  Tr,
} from "@patternfly/react-table";
import { Range, useVirtualizer } from "@tanstack/react-virtual";
import styled from "styled-components";
import { Resource, words } from "@inmanta/web-console-core";
import { DiffStatusIcon } from "./DiffStatusIcon";
import {
  getDrawnResourceListTbodies,
  getDrawnRowIndexes,
  getResourceListTableRows,
} from "./helpers";
import {
  Item,
  RESOURCE_ROW_ESTIMATED_HEIGHT,
  ResourceListGroup,
  STATUS_GROUP_HEADER_ROW_ESTIMATED_HEIGHT,
} from "./types";

interface Props {
  groups: ResourceListGroup[];
  listedItems: Item[];
  selectedIndex: number;
  onSelect: (resourceId: string) => void;
}

/**
 * The resources of a diff as a compact table with a row group per status, each headed by its
 * status icon, name and count, and the selected resource highlighted. The table scrolls in its own
 * container and only the rows in view are drawn, so a diff of thousands of resources stays fast.
 * The arrow keys select the previous or next resource, and the selected resource scrolls into view.
 *
 * @props {Props} props - The component props
 *  @prop {ResourceListGroup[]} groups - The resources, grouped by status
 *  @prop {Item[]} listedItems - The same resources in the order they show, group after group
 *  @prop {number} selectedIndex - The index in listedItems of the resource whose diff is shown
 *  @prop {(resourceId: string) => void} onSelect - Called with the id of the resource to show
 *
 * @returns {React.FC<Props>} The resource list
 */
const ResourceListView: React.FC<Props> = ({ groups, listedItems, selectedIndex, onSelect }) => {
  const [scrollElement, setScrollElement] = useState<HTMLDivElement | null>(null);
  const rowIdPrefix = useId();
  const getRowElementId = (index: number) => `${rowIdPrefix}-${index}`;
  const selectedElementId = getRowElementId(selectedIndex);
  const shouldFocusSelectedRowRef = useRef(false);

  const rows = useMemo(() => getResourceListTableRows(groups), [groups]);
  const selectedRowIndex = useMemo(
    () => rows.findIndex((row) => row.kind === "resource" && row.itemIndex === selectedIndex),
    [rows, selectedIndex]
  );
  const rangeExtractor = useCallback(
    (range: Range) => getDrawnRowIndexes(range, selectedRowIndex),
    [selectedRowIndex]
  );

  const virtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => scrollElement,
    estimateSize: (rowIndex) =>
      rows[rowIndex].kind === "resource"
        ? RESOURCE_ROW_ESTIMATED_HEIGHT
        : STATUS_GROUP_HEADER_ROW_ESTIMATED_HEIGHT,
    overscan: 10,
    rangeExtractor,
  });

  useEffect(() => {
    virtualizer.scrollToIndex(selectedRowIndex, { align: "auto" });

    if (shouldFocusSelectedRowRef.current) {
      shouldFocusSelectedRowRef.current = false;
      document.getElementById(selectedElementId)?.focus();
    }
  }, [virtualizer, scrollElement, selectedRowIndex, selectedElementId]);

  const getIndexToStepFrom = (): number => {
    const focusedIndex = listedItems.findIndex(
      (_item, index) => getRowElementId(index) === document.activeElement?.id
    );

    return focusedIndex < 0 ? selectedIndex : focusedIndex;
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];

    if (step === undefined) {
      return;
    }

    event.preventDefault();
    const nextIndex = getIndexToStepFrom() + step;

    if (nextIndex < 0 || nextIndex >= listedItems.length) {
      return;
    }

    shouldFocusSelectedRowRef.current = true;
    onSelect(listedItems[nextIndex].id);
  };

  const renderRow = (rowIndex: number) => {
    const row = rows[rowIndex];

    if (row.kind === "statusGroupHeader") {
      return (
        <Tr
          key={`header-${row.status}`}
          ref={virtualizer.measureElement}
          data-index={rowIndex}
          aria-rowindex={rowIndex + 1}
          isStriped
        >
          <Th colSpan={2} scope="rowgroup" isSubheader>
            <Flex gap={{ default: "gapSm" }} alignItems={{ default: "alignItemsCenter" }}>
              <DiffStatusIcon status={row.status} />
              <FlexItem>{words(`desiredState.compare.status.${row.status}`)}</FlexItem>
              <Badge isRead>{row.resourceCount}</Badge>
            </Flex>
          </Th>
        </Tr>
      );
    }

    const isSelected = row.itemIndex === selectedIndex;

    return (
      <Tr
        key={row.item.id}
        ref={virtualizer.measureElement}
        data-index={rowIndex}
        aria-rowindex={rowIndex + 1}
        id={getRowElementId(row.itemIndex)}
        isClickable
        isRowSelected={isSelected}
        onRowClick={() => onSelect(row.item.id)}
        aria-selected={isSelected}
        tabIndex={isSelected ? 0 : -1}
      >
        <Td modifier="fitContent">
          <DiffStatusIcon status={row.item.status} />
        </Td>
        <Td>
          <ResourceListRowName item={row.item} />
        </Td>
      </Tr>
    );
  };

  const tbodies = getDrawnResourceListTbodies(
    rows,
    virtualizer.getVirtualItems(),
    virtualizer.getTotalSize()
  );

  return (
    <OuterScrollContainer>
      <FilledInnerScrollContainer ref={setScrollElement}>
        <Table
          variant="compact"
          aria-label={words("resources")}
          aria-rowcount={rows.length}
          onKeyDown={onKeyDown}
        >
          {tbodies.map((tbody) => (
            <Tbody key={tbody.status}>
              {tbody.rows.map((tbodyRow) =>
                tbodyRow.kind === "spacer" ? (
                  <Tr key={tbodyRow.key} aria-hidden style={{ height: tbodyRow.height }}>
                    <Td colSpan={2} noPadding />
                  </Tr>
                ) : (
                  renderRow(tbodyRow.rowIndex)
                )
              )}
            </Tbody>
          ))}
        </Table>
      </FilledInnerScrollContainer>
    </OuterScrollContainer>
  );
};

/**
 * The name of a resource in the list: the value of its id, then its type and agent. An id that
 * doesn't parse shows in full. A truncated line shows its full text on hover but is no tab stop,
 * so Tab leaves the list in one step. Skipped when the list re-renders for a new selection, so
 * stepping through the list only updates the rows' selected state.
 *
 * @props {{ item: Item }} props - The component props
 *  @prop {Item} item - The resource
 *
 * @returns {React.FC<{ item: Item }>} The resource name
 */
const ResourceListRowName = React.memo<{ item: Item }>(({ item }) => {
  const id = Resource.IdParser.parse(item.id);

  return (
    <Flex direction={{ default: "column" }} gap={{ default: "gapNone" }}>
      <Truncate content={id?.attributeValue ?? item.id} tabIndex={-1} />
      {id && (
        <Content component="small">
          <Truncate
            content={words("desiredState.compare.resource.typeAndAgent")(
              id.entityType,
              id.agentName
            )}
            tabIndex={-1}
          />
        </Content>
      )}
    </Flex>
  );
});

/**
 * The scroll container of the resource list, filling its outer container instead of taking the
 * height of its rows, so the list knows how many rows fit in view before it draws any.
 */
const FilledInnerScrollContainer = styled(InnerScrollContainer)`
  flex-grow: 1;
`;

/**
 * The resource list, skipped when the page re-renders with the same groups and selection, like
 * when the Compliance Check page polls its list of reports.
 */
export const ResourceList = React.memo(ResourceListView);
