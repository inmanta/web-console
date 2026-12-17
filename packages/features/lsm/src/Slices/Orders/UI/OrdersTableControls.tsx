import React from "react";
import { Toolbar, ToolbarItem, ToolbarContent } from "@patternfly/react-core";

interface Props {
  paginationWidget: React.ReactNode;
}

/**
 * The toolbar above the orders table.
 *
 * @props {Props} props - The props of the component.
 *  @prop {React.ReactNode} paginationWidget - The pagination widget.
 *
 * @returns {React.FC<Props>} The orders table toolbar.
 */
export const OrdersTableControls: React.FC<Props> = ({ paginationWidget }) => {
  return (
    <Toolbar>
      <ToolbarContent>
        <ToolbarItem variant="pagination">{paginationWidget}</ToolbarItem>
      </ToolbarContent>
    </Toolbar>
  );
};
