import React, { useEffect, useRef } from "react";
import { Breadcrumb, BreadcrumbItem, Divider, DrawerHead, Flex } from "@patternfly/react-core";
import { AngleLeftIcon } from "@patternfly/react-icons";
import { InnerScrollContainer, Table, Tbody, Td, Tr } from "@patternfly/react-table";
import styled from "styled-components";
import { words } from "@inmanta/web-console-core";
import { scrollRowIntoView } from "@inmanta/web-console-ui/Utils";
import { AttributeListRow } from "./AttributeListRow";
import { getPathSteps } from "./helpers";
import { ATTRIBUTE_PATH_SEPARATOR } from "./types";
import type { AttributeListItem, EmbeddedEntityListItem } from "./types";

interface Props {
  serviceName: string;
  listedItems: AttributeListItem[];
  listedEntity: EmbeddedEntityListItem | undefined;
  selectedPath: string;
  onSelect: (path: string) => void;
  onOpen: (entityPath: string) => void;
  onGoUp: (entityPath: string) => void;
}

/**
 * The items of one level of the service entity as a compact table, under a breadcrumb with the
 * path to that level, which stays in view while the items scroll. An embedded entity opens in the
 * list, and inside one the first row goes back a level, like a drilldown menu. The up and down keys
 * select the previous or next item, the right key opens an embedded entity and the left key goes
 * back a level. The list has one tab stop, which it scrolls into view: the selected row, or the
 * back row while the listed embedded entity itself is selected.
 *
 * @props {Props} props - The component props
 *  @prop {string} serviceName - The name of the service, the first step of the breadcrumb
 *  @prop {AttributeListItem[]} listedItems - The items of the open level, A to Z
 *  @prop {EmbeddedEntityListItem | undefined} listedEntity - The embedded entity whose items are listed, undefined for the service itself
 *  @prop {string} selectedPath - The path of the item shown in the detail panel
 *  @prop {(path: string) => void} onSelect - Called with the path of the item to select
 *  @prop {(entityPath: string) => void} onOpen - Called with the path of the embedded entity to show the items of
 *  @prop {(entityPath: string) => void} onGoUp - Called with the path of the embedded entity to leave, which gets selected in the level it belongs to
 *
 * @returns {React.FC<Props>} The attribute list
 */
export const AttributeList: React.FC<Props> = ({
  serviceName,
  listedItems,
  listedEntity,
  selectedPath,
  onSelect,
  onOpen,
  onGoUp,
}) => {
  const tabStopRowRef = useRef<HTMLTableRowElement>(null);
  const shouldFocusTabStopRowRef = useRef(false);
  const selectedIndex = listedItems.findIndex((item) => item.path === selectedPath);
  const isBackRowTabStop = selectedIndex === -1;

  useEffect(() => {
    if (shouldFocusTabStopRowRef.current) {
      shouldFocusTabStopRowRef.current = false;
      tabStopRowRef.current?.focus();
    }

    scrollRowIntoView(tabStopRowRef, { block: "nearest" });
  }, [selectedPath, listedEntity?.path]);

  const openEntityRow = (entityPath: string) => {
    shouldFocusTabStopRowRef.current = true;
    onOpen(entityPath);
  };

  const goUp = (entityPath: string) => {
    shouldFocusTabStopRowRef.current = true;
    onGoUp(entityPath);
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    // The browser has its own shortcuts on these, e.g. Alt+Left to go back a page.
    if (event.altKey || event.ctrlKey || event.metaKey) {
      return;
    }

    const selectedItem = listedItems[selectedIndex];

    switch (event.key) {
      case "ArrowDown":
      case "ArrowUp": {
        event.preventDefault();
        const nextItem = listedItems[selectedIndex + (event.key === "ArrowDown" ? 1 : -1)];

        if (nextItem !== undefined) {
          shouldFocusTabStopRowRef.current = true;
          onSelect(nextItem.path);
        }

        return;
      }
      case "ArrowRight":
        if (selectedItem?.kind === "EmbeddedEntity") {
          event.preventDefault();
          openEntityRow(selectedItem.path);
        }

        return;
      case "ArrowLeft":
        if (listedEntity !== undefined) {
          event.preventDefault();
          goUp(listedEntity.path);
        }

        return;
    }
  };

  const levelSteps = [
    { path: "", name: serviceName },
    ...(listedEntity ? getPathSteps(listedEntity.path) : []).map((path) => ({
      path,
      name: path.split(ATTRIBUTE_PATH_SEPARATOR).at(-1) ?? path,
    })),
  ];
  const parentLevelName = levelSteps.at(-2)?.name;

  return (
    <>
      <DrawerHead>
        <Breadcrumb aria-label={words("catalog.attributes.path")}>
          {levelSteps.map((step, position) =>
            position === levelSteps.length - 1 ? (
              <OpenLevelBreadcrumbItem key={step.path} isActive>
                {step.name}
              </OpenLevelBreadcrumbItem>
            ) : (
              <BreadcrumbItem
                key={step.path}
                component="button"
                onClick={() => goUp(levelSteps[position + 1].path)}
              >
                {step.name}
              </BreadcrumbItem>
            )
          )}
        </Breadcrumb>
      </DrawerHead>
      <Divider />
      <InnerScrollContainer>
        <Table
          variant="compact"
          gridBreakPoint=""
          aria-label={words("attributes")}
          onKeyDown={onKeyDown}
        >
          <Tbody>
            {listedEntity && parentLevelName !== undefined && (
              <Tr
                ref={isBackRowTabStop ? tabStopRowRef : undefined}
                isClickable
                onRowClick={() => goUp(listedEntity.path)}
                tabIndex={isBackRowTabStop ? 0 : -1}
                aria-label={words("catalog.attributes.backTo")(parentLevelName)}
              >
                <Td colSpan={3}>
                  <Flex gap={{ default: "gapSm" }} alignItems={{ default: "alignItemsCenter" }}>
                    <AngleLeftIcon />
                    {parentLevelName}
                  </Flex>
                </Td>
              </Tr>
            )}
            {listedItems.map((item) => (
              <AttributeListRow
                key={item.path}
                ref={item.path === selectedPath ? tabStopRowRef : undefined}
                item={item}
                isSelected={item.path === selectedPath}
                onClick={() =>
                  item.kind === "EmbeddedEntity" ? openEntityRow(item.path) : onSelect(item.path)
                }
              />
            ))}
          </Tbody>
        </Table>
      </InnerScrollContainer>
    </>
  );
};

const OpenLevelBreadcrumbItem = styled(BreadcrumbItem)`
  font-weight: var(--pf-t--global--font--weight--body--bold);
`;
