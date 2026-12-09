import React from "react";
import { Link as RRLink } from "react-router";
import styled from "styled-components";
import { useLinkSearch } from "./useLinkSearch";

interface Props {
  pathname: string;
  search?: string;
  envOnly?: boolean;
  id?: string;
  "aria-label"?: string;
  children?: React.ReactNode;
}

/**
 * The action of a split `MenuToggle` as a router link, in place of a `MenuToggleAction` button.
 * It keeps the current search, or only the environment with `envOnly`.
 *
 * @example <MenuToggle splitButtonItems={[<MenuToggleActionLink key="add" pathname={url}>Add</MenuToggleActionLink>]} />
 *
 * @props {Props} props - The component props
 *  @prop {string} pathname - The path the link goes to
 *  @prop {string} [search] - The search to use instead of the current one
 *  @prop {boolean} [envOnly] - Keeps only the environment of the current search
 *  @prop {string} [id] - The id of the link
 *  @prop {string} [aria-label] - The accessible name of the link, instead of its content
 *  @prop {React.ReactNode} [children] - The content of the link
 * @returns {React.ReactElement} The link
 */
export const MenuToggleActionLink: React.FC<Props> = ({
  pathname,
  search: newSearch,
  envOnly,
  ...linkProps
}) => {
  const search = useLinkSearch(newSearch, envOnly);

  return (
    <ActionLink
      {...linkProps}
      to={{ pathname, search }}
      // PatternFly styles the action of a split toggle through this class.
      className="pf-v6-c-menu-toggle__button"
    />
  );
};

const ActionLink = styled(RRLink)`
  color: inherit;
  text-decoration: none;
`;
