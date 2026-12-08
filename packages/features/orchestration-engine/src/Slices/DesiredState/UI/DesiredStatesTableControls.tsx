import React from "react";
import { Toolbar, ToolbarContent, ToolbarGroup, ToolbarItem } from "@patternfly/react-core";
import { words } from "@inmanta/web-console-core";
import { CompileWidget } from "@inmanta/web-console-feature-orchestration-engine/Components/CompileWidget";
import { FilterToggleButton } from "@inmanta/web-console-ui/Components/FilterDrawer";
import { CompareSelectionWidget } from "./Components/CompareSelectionWidget";

interface Props {
  paginationWidget: React.ReactNode;
  onToggleFilters: () => void;
  isDrawerExpanded: boolean;
  activeFilterCount: number;
}

/**
 * The toolbar above the desired states table: the compile widget, the compare selection, the pagination and the filter toggle.
 *
 * @props {Props} props - The props of the component.
 *  @prop {React.ReactNode} paginationWidget - The pagination widget.
 *  @prop {() => void} onToggleFilters - Opens or closes the filter drawer.
 *  @prop {boolean} isDrawerExpanded - Whether the filter drawer is open.
 *  @prop {number} activeFilterCount - The number of active filters.
 *
 * @returns {React.FC<Props>} The desired states table toolbar.
 */
export const DesiredStatesTableControls: React.FC<Props> = ({
  paginationWidget,
  onToggleFilters,
  isDrawerExpanded,
  activeFilterCount,
}) => (
  <Toolbar>
    <ToolbarContent>
      <ToolbarGroup>
        <CompileWidget />
      </ToolbarGroup>
      <ToolbarGroup>
        <CompareSelectionWidget />
      </ToolbarGroup>
      <ToolbarItem variant="pagination">{paginationWidget}</ToolbarItem>
      <ToolbarItem>
        <FilterToggleButton
          onClick={onToggleFilters}
          isExpanded={isDrawerExpanded}
          activeFilterCount={activeFilterCount}
          label={words("filters")}
        />
      </ToolbarItem>
    </ToolbarContent>
  </Toolbar>
);
