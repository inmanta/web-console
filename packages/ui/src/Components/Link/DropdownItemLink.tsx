import React, { forwardRef, useMemo } from "react";
import { Link as RRLink, LinkProps as RRLinkProps } from "react-router";
import { DropdownItem, DropdownItemProps } from "@patternfly/react-core";
import { useLinkSearch } from "./useLinkSearch";

interface Props extends Omit<DropdownItemProps, "component" | "to" | "ref"> {
  pathname: string;
  search?: string;
  envOnly?: boolean;
}

/**
 * A dropdown item that is a router link, so the menu item itself has the href and the link role.
 * It keeps the current search, or only the environment with `envOnly`. A disabled item is a
 * disabled menu item without a link.
 *
 * @props {Props} props - The component props, plus those of `DropdownItem`
 *  @prop {string} pathname - The path the link goes to
 *  @prop {string} [search] - The search to use instead of the current one
 *  @prop {boolean} [envOnly] - Keeps only the environment of the current search
 * @returns {React.ReactElement} The dropdown item
 */
export const DropdownItemLink: React.FC<Props> = ({
  pathname,
  search: newSearch,
  envOnly,
  isDisabled,
  ...itemProps
}) => {
  const search = useLinkSearch(newSearch, envOnly);

  // A stable component per target, so the item isn't remounted, and loses focus, on every render.
  const component = useMemo(
    () =>
      forwardRef<HTMLAnchorElement, Omit<RRLinkProps, "to">>((props, ref) => (
        <RRLink {...props} ref={ref} to={{ pathname, search }} />
      )),
    [pathname, search]
  );

  if (isDisabled) {
    return <DropdownItem {...itemProps} isDisabled />;
  }

  return <DropdownItem {...itemProps} component={component} />;
};
