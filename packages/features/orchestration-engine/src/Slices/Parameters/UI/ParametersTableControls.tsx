import React from "react";
import { Toolbar, ToolbarContent, ToolbarItem } from "@patternfly/react-core";
import { words } from "@inmanta/web-console-core";
import { FilterToggleButton } from "@inmanta/web-console-ui/Components/FilterDrawer";

interface Props {
  paginationWidget: React.ReactNode;
  onToggleFilters: () => void;
  isDrawerExpanded: boolean;
  activeFilterCount: number;
}

/**
 * The ParametersTableControls component for the Parameters page.
 *
 * Renders the toolbar with the pagination widget and the filter toggle button
 * that opens the side-panel filter drawer.
 *
 * @Props {Props} - Component props.
 *  @prop {React.ReactNode} paginationWidget - The pagination widget.
 *  @prop {() => void} onToggleFilters - The function to toggle the filter drawer.
 *  @prop {boolean} isDrawerExpanded - Whether the filter drawer is expanded.
 *  @prop {number} activeFilterCount - The number of active filters.
 *
 * @returns {React.ReactElement} The rendered table controls.
 */
export const ParametersTableControls: React.FC<Props> = ({
  paginationWidget,
  onToggleFilters,
  isDrawerExpanded,
  activeFilterCount,
}) => (
  <Toolbar>
    <ToolbarContent>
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
