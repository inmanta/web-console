import React from "react";
import { useHref, useLinkClickHandler, useLocation } from "react-router";
import { DropdownItem, DropdownItemProps } from "@patternfly/react-core";

interface Props extends Omit<DropdownItemProps, "component" | "to" | "onClick" | "ref"> {
  pathname: string;
}

/**
 * A dropdown item that is a router link, so the menu item itself is the `<a href>`. It keeps the
 * current search. A disabled item is a disabled menu item without a link.
 *
 * @props {Props} props - The component props, plus those of `DropdownItem`
 *  @prop {string} pathname - The path the link goes to
 * @returns {React.ReactElement} The dropdown item
 */
export const DropdownItemLink: React.FC<Props> = ({ pathname, isDisabled, ...itemProps }) => {
  const { search } = useLocation();
  const href = useHref({ pathname, search });
  // PatternFly gives an external link item target="_blank".
  const target = itemProps.isExternalLink ? "_blank" : itemProps.target;
  const onClick = useLinkClickHandler<HTMLElement>({ pathname, search }, { target });

  if (isDisabled) {
    return <DropdownItem {...itemProps} isDisabled />;
  }

  return <DropdownItem {...itemProps} to={href} onClick={onClick} />;
};
