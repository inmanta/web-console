import React from "react";
import {
  Badge,
  Button,
  Flex,
  FlexItem,
  Toolbar,
  ToolbarContent,
  ToolbarItem,
} from "@patternfly/react-core";
import { FilterIcon } from "@patternfly/react-icons";
import { words } from "@inmanta/web-console-core";

interface Props {
  paginationWidget: React.ReactNode;
  onToggleFilters: () => void;
  isDrawerExpanded: boolean;
  activeFilterCount: number;
}

/**
 * The toolbar above the resources of a desired state version: the pagination and the filter toggle.
 *
 * @props {Props} props - The props of the component.
 *  @prop {React.ReactNode} paginationWidget - The pagination widget.
 *  @prop {() => void} onToggleFilters - Opens or closes the filter drawer.
 *  @prop {boolean} isDrawerExpanded - Whether the filter drawer is open.
 *  @prop {number} activeFilterCount - The number of active filters.
 *
 * @returns {React.FC<Props>} The version resources table toolbar.
 */
export const VersionResourceTableControls: React.FC<Props> = ({
  paginationWidget,
  onToggleFilters,
  isDrawerExpanded,
  activeFilterCount,
}) => (
  <Toolbar aria-label="DesiredStateDetails-toolbar">
    <ToolbarContent>
      <ToolbarItem variant="pagination">{paginationWidget}</ToolbarItem>
      <ToolbarItem>
        <Button
          onClick={onToggleFilters}
          variant="link"
          icon={<FilterIcon />}
          iconPosition="end"
          aria-pressed={isDrawerExpanded}
        >
          <Flex
            alignItems={{ default: "alignItemsCenter" }}
            spaceItems={{ default: "spaceItemsSm" }}
          >
            <FlexItem>
              <Badge>{activeFilterCount}</Badge>
            </FlexItem>
            <FlexItem>{words("filters")}</FlexItem>
          </Flex>
        </Button>
      </ToolbarItem>
    </ToolbarContent>
  </Toolbar>
);
