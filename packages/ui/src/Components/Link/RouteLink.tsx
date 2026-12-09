import React, { useContext } from "react";
import { DependencyContext } from "@inmanta/web-console-core/Dependency";
import { RouteKind, RouteParams } from "@inmanta/web-console-core/Domain/Route";
import { Link, LinkProps } from "./Link";

interface Props<K extends RouteKind> extends Omit<LinkProps, "pathname"> {
  kind: K;
  params: RouteParams<K>;
}

/**
 * A `Link` to the page of a route. When the app doesn't register that route, e.g. because the
 * feature that owns the page isn't part of the app, it shows the children without a link.
 *
 * @example <RouteLink kind="CompileDetails" params={{ id }}>Compile report</RouteLink>
 *
 * @props {Props} props - The component props, plus those of `Link` except `pathname`
 *  @prop {RouteKind} kind - The route of the page
 *  @prop {RouteParams} params - The params of the route
 * @returns {React.ReactElement} The link, or the children when the route isn't registered
 */
export const RouteLink = <K extends RouteKind>({
  kind,
  params,
  ...linkProps
}: Props<K>): React.ReactElement => {
  const { routeManager } = useContext(DependencyContext);

  if (!routeManager.has(kind)) {
    return <>{linkProps.children}</>;
  }

  return <Link {...linkProps} pathname={routeManager.getUrl(kind, params)} />;
};
