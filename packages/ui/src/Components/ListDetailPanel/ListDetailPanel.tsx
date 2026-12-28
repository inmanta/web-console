import React from "react";
import { Drawer, DrawerContent, DrawerPanelContent, Panel } from "@patternfly/react-core";
import styled from "styled-components";

interface Props {
  list: React.ReactNode;
  details: React.ReactNode;
}

/**
 * A bordered panel with a list on the left and the details of the selected item in a resizable
 * drawer panel on the right. It takes the height of its parent, and the list and the details
 * scroll on their own.
 *
 * @props {Props} props - The component props
 *  @prop {React.ReactNode} list - The list, in one or more `DrawerContentBody`
 *  @prop {React.ReactNode} details - The details, e.g. a `DrawerHead` and a `DrawerPanelBody`
 *
 * @returns {React.FC<Props>} The list and the details in one panel
 */
export const ListDetailPanel: React.FC<Props> = ({ list, details }) => (
  <OutlinedPanel variant="bordered">
    <Drawer isStatic isExpanded>
      <DrawerContent
        panelContent={
          <DrawerPanelContent isResizable defaultSize="65%" minSize="400px">
            {details}
          </DrawerPanelContent>
        }
      >
        {list}
      </DrawerContent>
    </Drawer>
  </OutlinedPanel>
);

/**
 * The bordered panel, with its border drawn above the layers of the drawer, whose backgrounds
 * would hide it, and the corners of the list and the details clipped to its rounded corners.
 *
 * @note This raises PatternFly's `.pf-v6-c-panel::before` border, so check it on a PatternFly
 * major upgrade.
 */
const OutlinedPanel = styled(Panel)`
  height: 100%;
  overflow: hidden;

  &::before {
    z-index: var(--pf-t--global--z-index--md);
  }
`;
