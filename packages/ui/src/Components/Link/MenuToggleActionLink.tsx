import React from "react";
import { Link as RRLink, useLocation } from "react-router";
import styled from "styled-components";

interface Props {
  pathname: string;
  id?: string;
  children?: React.ReactNode;
}

/**
 * The action of a split `MenuToggle` as a router link, in place of a `MenuToggleAction` button.
 * It keeps the current search.
 *
 * @example <MenuToggle splitButtonItems={[<MenuToggleActionLink key="add" pathname={url}>Add</MenuToggleActionLink>]} />
 *
 * @props {Props} props - The component props
 *  @prop {string} pathname - The path the link goes to
 *  @prop {string} [id] - The id of the link
 *  @prop {React.ReactNode} [children] - The content of the link
 * @returns {React.ReactElement} The link
 */
export const MenuToggleActionLink: React.FC<Props> = ({ pathname, ...linkProps }) => {
  const { search } = useLocation();

  return (
    <ActionLink
      {...linkProps}
      to={{ pathname, search }}
      // PatternFly styles the action of a split toggle through this class.
      className="pf-v6-c-menu-toggle__button"
    />
  );
};

// `&&` outweighs PatternFly's `.pf-v6-c-content a` link style, which page headers inside `Content` get.
const ActionLink = styled(RRLink)`
  && {
    color: inherit;
    text-decoration: none;
  }
`;
