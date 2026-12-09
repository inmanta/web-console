import React from "react";
import { useHref, useLinkClickHandler } from "react-router";
import { DropdownItem, DropdownItemProps } from "@patternfly/react-core";
import { useLinkSearch } from "./useLinkSearch";

interface Props extends Omit<DropdownItemProps, "component" | "to" | "onClick" | "ref"> {
  pathname: string;
  search?: string;
  envOnly?: boolean;
}

/**
 * A dropdown item that is a router link, so the menu item itself is the `<a href>`. It keeps the
 * current search, or only the environment with `envOnly`. A disabled item is a disabled menu
 * item without a link.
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
  const href = useHref({ pathname, search });
  const onClick = useLinkClickHandler<HTMLElement>({ pathname, search });

  if (isDisabled) {
    return <DropdownItem {...itemProps} isDisabled />;
  }

  return <DropdownItem {...itemProps} to={href} onClick={onClick} />;
};
