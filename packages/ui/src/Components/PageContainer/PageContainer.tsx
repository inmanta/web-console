import React from "react";
import { Content, Flex, FlexItem, PageSection, PageSectionProps } from "@patternfly/react-core";

interface Props extends PageSectionProps {
  pageTitle: string | React.ReactNode;
  actions?: React.ReactNode;
  description?: React.ReactNode;
  stickyHeader?: React.ReactNode;
}

const stickyHeaderStyle: React.CSSProperties = {
  position: "sticky",
  top: 0,
  zIndex: 400,
  backgroundColor: "var(--pf-t--global--background--color--primary--default)",
  paddingBottom: "var(--pf-t--global--spacer--md)",
};

/**
 * The frame of a page: its title section and a content section that scrolls on its own.
 *
 * @props {Props} props - The props of the component.
 *  @prop {string | React.ReactNode} pageTitle - The title, rendered as the page's h1.
 *  @prop {React.ReactNode} [actions] - The page actions, on the right of the title.
 *  @prop {React.ReactNode} [description] - Text under the title.
 *  @prop {React.ReactNode} [stickyHeader] - Content under the title that stays in view, e.g. a table's toolbar.
 *  The other props go to the content section.
 *
 * @returns {React.FC<Props>} The page frame around its children.
 */
export const PageContainer: React.FC<React.PropsWithChildren<Props>> = ({
  children,
  pageTitle,
  actions,
  description,
  stickyHeader,
  style,
  ...props
}) => (
  <>
    <PageSection hasBodyWrapper={false} style={stickyHeader ? stickyHeaderStyle : undefined}>
      <Content>
        {actions ? (
          <Flex
            alignItems={{ default: description ? "alignItemsFlexStart" : "alignItemsCenter" }}
            justifyContent={{ default: "justifyContentSpaceBetween" }}
            flexWrap={description ? { default: "nowrap" } : undefined}
          >
            <FlexItem flex={description ? { default: "flex_1" } : undefined}>
              <Content component="h1">{pageTitle}</Content>
              {description}
            </FlexItem>
            <FlexItem>{actions}</FlexItem>
          </Flex>
        ) : (
          <>
            <Content component="h1">{pageTitle}</Content>
            {description}
          </>
        )}
      </Content>
      {stickyHeader}
    </PageSection>
    {/* The content section scrolls on its own, so the breadcrumbs and title above it stay in view. */}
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
