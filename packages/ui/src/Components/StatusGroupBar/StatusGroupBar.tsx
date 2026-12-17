import React from "react";
import { Content, Flex, FlexItem, Popover, Skeleton } from "@patternfly/react-core";
import { Resource } from "@inmanta/web-console-core";
import { statusGroupIcons } from "../CompoundResourceStatus/config";
import { LegendBar, type LegendItemDetails } from "../LegendBar";

/** Height of every segment, and of the placeholder while the items load. */
const ITEM_HEIGHT = "20px";

interface Props {
  icon: keyof Resource.CompoundStateSummary;
  title: string;
  items: Omit<LegendItemDetails, "height">[] | undefined;
  loadingText?: string;
  emptyLabel?: string;
  "aria-label": string;
  "data-testid"?: string;
}

/**
 * A legend bar after the icon of a status group, which shows the title on hover.
 * A placeholder shows while the items load.
 *
 * @props {Props} props - The props of the component.
 *  @prop {keyof Resource.CompoundStateSummary} icon - The status group whose icon goes before the bar.
 *  @prop {string} title - What the bar shows, in the popover of the icon.
 *  @prop {LegendItemDetails[] | undefined} items - The segments of the bar, undefined while they load.
 *  @prop {string} [loadingText] - Read by screen readers while the items load.
 *  @prop {string} [emptyLabel] - Shown in the bar when there are no items.
 *  @prop {string} aria-label - The accessible name of the bar.
 *  @prop {string} [data-testid] - The test id of the bar.
 *
 * @returns {React.FC<Props>} The bar with its status group icon.
 */
export const StatusGroupBar: React.FC<Props> = ({
  icon,
  title,
  items,
  loadingText,
  emptyLabel,
  ...props
}) => (
  <Flex flex={{ default: "flex_1" }} alignItems={{ default: "alignItemsCenter" }}>
    <FlexItem style={{ display: "inline-flex" }}>
      <Popover
        bodyContent={<Content component="p">{title}</Content>}
        triggerAction="hover"
        position="left"
      >
        {statusGroupIcons[icon]()}
      </Popover>
    </FlexItem>
    <FlexItem flex={{ default: "flex_1" }}>
      {items ? (
        <LegendBar
          {...props}
          items={items.map((item) => ({ ...item, height: ITEM_HEIGHT }))}
          label={emptyLabel}
        />
      ) : (
        <Skeleton height={ITEM_HEIGHT} screenreaderText={loadingText} />
      )}
    </FlexItem>
  </Flex>
);
