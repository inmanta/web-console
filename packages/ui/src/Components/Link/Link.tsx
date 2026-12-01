import React, { forwardRef } from "react";
import { Link as RRLink, useLocation } from "react-router";
import { Flex } from "@patternfly/react-core";
import { ExternalLinkAltIcon } from "@patternfly/react-icons";
import styled from "styled-components";
import { words } from "@inmanta/web-console-core";
import { SearchHelper } from "@inmanta/web-console-core/Routing";

interface Props {
  isDisabled?: boolean;
  pathname: string;
  envOnly?: boolean;
  search?: string;
  className?: string;
  children?: React.ReactNode;
  variant?: "plain" | "default";
  fitContent?: boolean;
  opensInNewTab?: boolean;
}

/**
 * A router link that keeps the current search, or only the environment with `envOnly`. A link that
 * opens in a new tab ends with an external link icon, which screen readers read as
 * "(opens in new tab)".
 *
 * @props {Props} props - The component props
 *  @prop {boolean} [isDisabled] - Shows the children without a link
 *  @prop {string} pathname - The path the link goes to
 *  @prop {boolean} [envOnly] - Keeps only the environment of the current search
 *  @prop {string} [search] - The search to use instead of the current one
 *  @prop {string} [className] - The class name of the link
 *  @prop {React.ReactNode} [children] - The content of the link
 *  @prop {"plain" | "default"} [variant] - Plain keeps the text color and drops the underline
 *  @prop {boolean} [fitContent] - Sizes the link to its content instead of the full width
 *  @prop {boolean} [opensInNewTab] - Opens the link in a new browser tab
 */
export const Link: React.FC<Props> = forwardRef<HTMLAnchorElement, Props>(
  (
    {
      children,
      isDisabled,
      pathname,
      envOnly,
      search: newSearch,
      className,
      variant = "default",
      fitContent = false,
      opensInNewTab = false,
    },
    ref
  ) => {
    const { search: currentSearch } = useLocation();
    const search = newSearch
      ? newSearch
      : envOnly
        ? new SearchHelper().keepEnvOnly(currentSearch)
        : currentSearch;

    return isDisabled ? (
      <>{children}</>
    ) : (
      <StyledRRLink
        to={{ pathname, search }}
        className={className}
        ref={ref}
        target={opensInNewTab ? "_blank" : undefined}
        rel={opensInNewTab ? "noopener noreferrer" : undefined}
        $variant={variant}
        $fitContent={fitContent}
      >
        {opensInNewTab ? (
          <Flex
            component="span"
            display={{ default: "inlineFlex" }}
            gap={{ default: "gapXs" }}
            alignItems={{ default: "alignItemsCenter" }}
          >
            {children}
            <ExternalLinkAltIcon title={words("link.opensInNewTab")} />
          </Flex>
        ) : (
          children
        )}
      </StyledRRLink>
    );
  }
);

const StyledRRLink = styled(RRLink)<{ $variant?: "plain" | "default"; $fitContent?: boolean }>`
  display: inline-block;
  ${({ $fitContent }) => (!$fitContent ? "width: 100%;" : "")}
  color: ${({ $variant }) =>
    $variant === "plain" ? "inherit" : "var(--pf-t--global--text--color--link--default)"};
  ${({ $variant }) => ($variant === "plain" ? "text-decoration:none" : "")};
`;
