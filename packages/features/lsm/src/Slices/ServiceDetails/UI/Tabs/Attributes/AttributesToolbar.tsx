import React from "react";
import { SearchInput, Toolbar, ToolbarContent, ToolbarItem } from "@patternfly/react-core";
import { words } from "@inmanta/web-console-core";
import { StructuredJsonToggle } from "@inmanta/web-console-ui/Components/StructuredJsonToggle";
import type { StructuredJsonView } from "@inmanta/web-console-ui/Components/StructuredJsonToggle";

interface Props {
  filterText: string;
  onFilterTextChange: (filterText: string) => void;
  view: StructuredJsonView;
  onViewChange: (view: StructuredJsonView) => void;
}

/**
 * The toolbar above the attributes of a service: the name filter of the attribute list, and the
 * Structured / JSON toggle. The JSON view has no list, so it hides the filter.
 *
 * @props {Props} props - The component props
 *  @prop {string} filterText - The text the attribute list is filtered on, "" for no filter
 *  @prop {(filterText: string) => void} onFilterTextChange - Called with the new filter text
 *  @prop {StructuredJsonView} view - The selected view
 *  @prop {(view: StructuredJsonView) => void} onViewChange - Called with the view to show
 *
 * @returns {React.FC<Props>} The attributes toolbar
 */
export const AttributesToolbar: React.FC<Props> = ({
  filterText,
  onFilterTextChange,
  view,
  onViewChange,
}) => (
  <Toolbar>
    <ToolbarContent>
      {view === "structured" && (
        <ToolbarItem>
          <SearchInput
            value={filterText}
            placeholder={words("catalog.attributes.filter.placeholder")}
            aria-label={words("catalog.attributes.filter.placeholder")}
            onChange={(_event, value) => onFilterTextChange(value)}
            onClear={() => onFilterTextChange("")}
          />
        </ToolbarItem>
      )}
      <ToolbarItem align={{ default: "alignEnd" }}>
        <StructuredJsonToggle
          view={view}
          onChange={onViewChange}
          aria-label={words("catalog.attributes.view.label")}
        />
      </ToolbarItem>
    </ToolbarContent>
  </Toolbar>
);
