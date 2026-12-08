import React, { forwardRef } from "react";
import { Link as RRLink, useLocation } from "react-router";
import { Button, ButtonVariant, Flex } from "@patternfly/react-core";
import { ExternalLinkAltIcon } from "@patternfly/react-icons";
import styled from "styled-components";
import { words } from "@inmanta/web-console-core";
import { SearchHelper } from "@inmanta/web-console-core/Routing";

export interface LinkProps {
  isDisabled?: boolean;
  pathname: string;
  envOnly?: boolean;
  search?: string;
  className?: string;
  children?: React.ReactNode;
  variant?: "plain" | "default";
  buttonVariant?: ButtonVariant;
  isInline?: boolean;
  fitContent?: boolean;
  opensInNewTab?: boolean;
}

/**
 * A router link that keeps the current search, or only the environment with `envOnly`. A link that
 * opens in a new tab ends with an external link icon, which screen readers read as
 * "(opens in new tab)".
 *
 * @props {LinkProps} props - The component props
 *  @prop {boolean} [isDisabled] - Shows the children without a link
 *  @prop {string} pathname - The path the link goes to
 *  @prop {boolean} [envOnly] - Keeps only the environment of the current search
 *  @prop {string} [search] - The search to use instead of the current one
 *  @prop {string} [className] - The class name of the link
 *  @prop {React.ReactNode} [children] - The content of the link
 *  @prop {"plain" | "default"} [variant] - Plain keeps the text color and drops the underline
 *  @prop {ButtonVariant} [buttonVariant] - Gives the link the look of a PatternFly button of this variant
 *  @prop {boolean} [isInline] - Keeps a link-variant button inline with the text around it
 *  @prop {boolean} [fitContent] - Sizes the link to its content instead of the full width
 *  @prop {boolean} [opensInNewTab] - Opens the link in a new browser tab
 */
export const Link: React.FC<LinkProps> = forwardRef<HTMLAnchorElement, LinkProps>(
  (
    {
      children,
      isDisabled,
      pathname,
      envOnly,
      search: newSearch,
      className,
      variant = "default",
      buttonVariant,
      isInline = false,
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

    if (isDisabled) {
      return <>{children}</>;
    }

    const content = opensInNewTab ? (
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
    );

    const routerLinkProps = {
      to: { pathname, search },
      className,
      target: opensInNewTab ? "_blank" : undefined,
      rel: opensInNewTab ? "noopener noreferrer" : undefined,
    };

    if (buttonVariant) {
      // PatternFly renders the router link itself, with the button classes, so the page gets one
      // anchor and no button nested in it.
      const button = (
        <Button
          component={RRLink}
          {...routerLinkProps}
          variant={buttonVariant}
          isInline={isInline}
          innerRef={ref}
        >
          {content}
        </Button>
      );

      return fitContent ? button : <FullWidth>{button}</FullWidth>;
    }

    return (
      <StyledRRLink {...routerLinkProps} ref={ref} $variant={variant} $fitContent={fitContent}>
        {content}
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

// The full-width box of a link without `fitContent`; the button-look link keeps its own width.
const FullWidth = styled.span`
  display: inline-block;
  width: 100%;
`;
