import React, { useEffect, useRef } from "react";
import {
  Badge,
  Breadcrumb,
  BreadcrumbItem,
  Button,
  Divider,
  DrawerHead,
  Flex,
  FlexItem,
} from "@patternfly/react-core";
import { AngleLeftIcon } from "@patternfly/react-icons";
import { InnerScrollContainer, Table, Tbody, Td, Th, Tr } from "@patternfly/react-table";
import styled from "styled-components";
import { words } from "@inmanta/web-console-core";
import { DynamicFAIcon } from "@inmanta/web-console-ui/Components/FaIcon";
import { scrollRowIntoView } from "@inmanta/web-console-ui/Utils";
import { AttributeListRow } from "./AttributeListRow";
import { getPathSteps } from "./helpers";
import { ATTRIBUTE_PATH_SEPARATOR } from "./types";
import type { AttributeListGroup, AttributeListItem } from "./types";

interface Props {
  serviceName: string;
  listedGroups: AttributeListGroup[];
  listedItems: AttributeListItem[];
  levelPath: string;
  isFiltered: boolean;
  selectedPath: string;
  onSelect: (path: string) => void;
  onOpen: (entityPath: string) => void;
  onGoUp: (entityPath: string) => void;
}

/**
 * The items of one level of the service entity as a compact table, under a breadcrumb with the
 * path to that level, which stays in view while the items scroll. A group with a form tab is headed
 * by the tab's icon, label and item count. An embedded entity opens in the list, and inside one the
 * first row goes back a level, like a drilldown menu. The up and down keys select the previous or
 * next item, the right key opens an embedded entity and the left key goes back a level.
 *
 * While filtered, the items come from every level: each shows the embedded entities it sits in. The
 * list has one tab stop, which it scrolls into view: the selected row, or the back row while the
 * opened embedded entity itself is selected.
 *
 * @props {Props} props - The component props
 *  @prop {string} serviceName - The name of the service, the first step of the breadcrumb
 *  @prop {AttributeListGroup[]} listedGroups - The items to list, grouped
 *  @prop {AttributeListItem[]} listedItems - The same items in the order they show, group after group
 *  @prop {string} levelPath - The path of the embedded entity the breadcrumb leads to, "" for the service itself and while filtered
 *  @prop {boolean} isFiltered - Whether the items are the matches of a filter
 *  @prop {string} selectedPath - The path of the item shown in the detail panel
 *  @prop {(path: string) => void} onSelect - Called with the path of the item to select
 *  @prop {(entityPath: string) => void} onOpen - Called with the path of the embedded entity to show the items of
 *  @prop {(entityPath: string) => void} onGoUp - Called with the path of the embedded entity to leave, which gets selected in the level it belongs to
 *
 * @returns {React.FC<Props>} The attribute list
 */
export const AttributeList: React.FC<Props> = ({
  serviceName,
  listedGroups,
  listedItems,
  levelPath,
  isFiltered,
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
  }, [selectedPath, levelPath, isFiltered]);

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
        if (levelPath !== "") {
          event.preventDefault();
          goUp(levelPath);
        }

        return;
    }
  };

  const levelSteps = [
    { path: "", name: serviceName },
    ...(levelPath === "" ? [] : getPathSteps(levelPath)).map((path) => ({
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
              <ParentLevelBreadcrumbItem
                key={step.path}
                component="button"
                onClick={() => goUp(levelSteps[position + 1].path)}
              >
                {step.name}
              </ParentLevelBreadcrumbItem>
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
          {parentLevelName !== undefined && (
            <Tbody>
              <Tr
                ref={isBackRowTabStop ? tabStopRowRef : undefined}
                isClickable
                onRowClick={() => goUp(levelPath)}
                tabIndex={isBackRowTabStop ? 0 : -1}
                aria-label={words("catalog.attributes.backTo")(parentLevelName)}
              >
                <Td>
                  <Button variant="link" isInline icon={<AngleLeftIcon />} tabIndex={-1}>
                    {parentLevelName}
                  </Button>
                </Td>
              </Tr>
            </Tbody>
          )}
          {listedGroups.map(({ formTab, items }) => (
            <Tbody key={formTab?.key ?? ""}>
              {formTab && (
                <Tr>
                  <Th scope="rowgroup" isSubheader>
                    <Flex gap={{ default: "gapSm" }} alignItems={{ default: "alignItemsCenter" }}>
                      {formTab.icon && <DynamicFAIcon icon={formTab.icon} isInline />}
                      <FormTabLabel>{formTab.label}</FormTabLabel>
                      <Badge isRead>{items.length}</Badge>
                    </Flex>
                  </Th>
                </Tr>
              )}
              {items.map((item) => (
                <AttributeListRow
                  key={item.path}
                  ref={item.path === selectedPath ? tabStopRowRef : undefined}
                  item={item}
                  isSelected={item.path === selectedPath}
                  isParentPathVisible={isFiltered}
                  onClick={() =>
                    item.kind === "EmbeddedEntity" ? openEntityRow(item.path) : onSelect(item.path)
                  }
                />
              ))}
            </Tbody>
          ))}
        </Table>
      </InnerScrollContainer>
    </>
  );
};

const OpenLevelBreadcrumbItem = styled(BreadcrumbItem)`
  font-weight: var(--pf-t--global--font--weight--body--bold);
`;

/**
 * A breadcrumb item with a button that takes the same space as plain text, like the open level. With
 * padding, the breadcrumb would be higher inside an embedded entity and its dividers off-center.
 */
const ParentLevelBreadcrumbItem = styled(BreadcrumbItem)`
  button {
    padding: 0;
  }
`;

const FormTabLabel = styled(FlexItem)`
  font-weight: var(--pf-t--global--font--weight--body--bold);
`;
