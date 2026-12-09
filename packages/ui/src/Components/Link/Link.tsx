import React, { forwardRef } from "react";
import { Link as RRLink, useLocation } from "react-router";
import { Button, ButtonVariant, Flex, FlexItem } from "@patternfly/react-core";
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
  id?: string;
  "aria-label"?: string;
  children?: React.ReactNode;
  variant?: "plain" | "default";
  buttonVariant?: ButtonVariant;
  isInline?: boolean;
  icon?: React.ReactNode;
  fitContent?: boolean;
  opensInNewTab?: boolean;
}

/**
 * A router link that keeps the current search, or only the environment with `envOnly`. A link that
 * opens in a new tab ends with an external link icon, which screen readers read as
 * "(opens in new tab)".
 *
 * @props {LinkProps} props - The component props
 *  @prop {boolean} [isDisabled] - Shows the children without a link, or a disabled button with `buttonVariant`
 *  @prop {string} pathname - The path the link goes to
 *  @prop {boolean} [envOnly] - Keeps only the environment of the current search
 *  @prop {string} [search] - The search to use instead of the current one
 *  @prop {string} [className] - The class name of the link
 *  @prop {string} [id] - The id of the link
 *  @prop {string} [aria-label] - The accessible name of the link, instead of its content
 *  @prop {React.ReactNode} [children] - The content of the link
 *  @prop {"plain" | "default"} [variant] - Plain keeps the text color and drops the underline. Ignored with `buttonVariant`
 *  @prop {ButtonVariant} [buttonVariant] - Gives the link the look of a PatternFly button of this variant
 *  @prop {boolean} [isInline] - With `buttonVariant`, keeps a link-variant button inline with the text around it
 *  @prop {React.ReactNode} [icon] - With `buttonVariant`, the icon of the button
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
      id,
      "aria-label": ariaLabel,
      variant = "default",
      buttonVariant,
      isInline = false,
      icon,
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

    if (isDisabled && !buttonVariant) {
      return <>{children}</>;
    }

    const content = opensInNewTab ? (
      <Flex
        component="span"
        display={{ default: "inlineFlex" }}
        gap={{ default: "gapXs" }}
        alignItems={{ default: "alignItemsCenter" }}
        flexWrap={{ default: "nowrap" }}
      >
        {children}
        {/* Keeps a space before "(opens in new tab)" in the accessible name, also without CSS. */}{" "}
        <FlexItem component="span" flex={{ default: "flexNone" }}>
          <ExternalLinkAltIcon title={words("link.opensInNewTab")} />
        </FlexItem>
      </Flex>
    ) : (
      children
    );

    const routerLinkProps = {
      to: { pathname, search },
      className,
      id,
      "aria-label": ariaLabel,
      target: opensInNewTab ? "_blank" : undefined,
      rel: opensInNewTab ? "noopener noreferrer" : undefined,
    };

    if (buttonVariant) {
      // PatternFly renders the router link itself, with the button classes, so the page gets one
      // anchor and no button nested in it.
      const button = isDisabled ? (
        <Button
          className={className}
          id={id}
          aria-label={ariaLabel}
          variant={buttonVariant}
          isInline={isInline}
          icon={icon}
          isAriaDisabled
        >
          {children}
        </Button>
      ) : (
        <Button
          component={RRLink}
          {...routerLinkProps}
          variant={buttonVariant}
          isInline={isInline}
          icon={icon}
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
