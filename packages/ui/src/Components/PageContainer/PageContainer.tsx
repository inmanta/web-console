import React from "react";
import { Content, Flex, FlexItem, PageSection, PageSectionProps } from "@patternfly/react-core";

interface Props extends PageSectionProps {
  pageTitle: string | React.ReactNode;
  titleAddon?: React.ReactNode;
  actions?: React.ReactNode;
  description?: React.ReactNode;
  stickyHeader?: React.ReactNode;
}

/**
 * The frame of a page: a title section, and a content section that scrolls on its own, so the
 * breadcrumbs and the title section stay in view.
 *
 * @props {Props} props - The props of the component.
 *  @prop {string | React.ReactNode} pageTitle - The title, rendered as the page's h1.
 *  @prop {React.ReactNode} [titleAddon] - Content next to the title, outside the h1, e.g. a live status label.
 *  @prop {React.ReactNode} [actions] - The page actions, on the right of the title.
 *  @prop {React.ReactNode} [description] - Text under the title.
 *  @prop {React.ReactNode} [stickyHeader] - Content under the title, in the title section, so it stays in view
 *  while the content scrolls, e.g. a table's toolbar.
 *  The other props go to the content section.
 *
 * @returns {React.FC<Props>} The page frame around its children.
 */
export const PageContainer: React.FC<React.PropsWithChildren<Props>> = ({
  children,
  pageTitle,
  titleAddon,
  actions,
  description,
  stickyHeader,
  style,
  ...props
}) => {
  const title = titleAddon ? (
    <Flex alignItems={{ default: "alignItemsCenter" }} gap={{ default: "gapSm" }}>
      <Content component="h1" style={{ marginBlockEnd: 0 }}>
        {pageTitle}
      </Content>
      {titleAddon}
    </Flex>
  ) : (
    <Content component="h1">{pageTitle}</Content>
  );

  return (
    <>
      <PageSection
        hasBodyWrapper={false}
        style={stickyHeader ? { paddingBlockEnd: "var(--pf-t--global--spacer--md)" } : undefined}
      >
        <Content>
          {actions ? (
            <Flex
              alignItems={{ default: description ? "alignItemsFlexStart" : "alignItemsCenter" }}
              justifyContent={{ default: "justifyContentSpaceBetween" }}
              flexWrap={description ? { default: "nowrap" } : undefined}
            >
              <FlexItem flex={description ? { default: "flex_1" } : undefined}>
                {title}
                {description}
              </FlexItem>
              <FlexItem>{actions}</FlexItem>
            </Flex>
          ) : (
            <>
              {title}
              {description}
            </>
          )}
        </Content>
        {stickyHeader && (
          <div style={{ marginBlockStart: "var(--pf-t--global--spacer--sm)" }}>{stickyHeader}</div>
        )}
      </PageSection>
      <PageSection
        hasBodyWrapper={false}
        {...props}
        style={{ flex: "1 1 auto", minHeight: 0, overflow: "auto", ...style }}
        isFilled
        padding={{ default: "padding" }}
      >
        {children}
      </PageSection>
    </>
  );
};
