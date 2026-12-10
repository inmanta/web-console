import React from "react";
import { Tooltip } from "@patternfly/react-core";
import styled, { css, keyframes } from "styled-components";

/** Segment height for bars that do not set their own. */
export const DEFAULT_ITEM_HEIGHT = "28px";

/**
 * @param id must be unique
 */
export interface Props {
  id: string;
  value: number;
  label: string;
  backgroundColor: string;
  color?: string;
  onClick?(id: string): void;
  height?: string;
  isEmpty?: boolean;

  /** Marks the item as a pressed toggle with a bold value. Leave unset for items that are not toggles. */
  isActive?: boolean;

  /** Fades the item, for example when it is left out of the active filters. Default false. */
  isDimmed?: boolean;

  /** Hides the in-segment value text, for bars too short to fit it legibly. Default true. */
  showValue?: boolean;

  /** Shows the segment as loading, with the shimmer of a PatternFly skeleton instead of its color. Default false. */
  isLoading?: boolean;
}

/**
 * Renders a legend item with a tooltip.
 * With an onClick it becomes a keyboard-reachable button, and `isActive` exposes it as a pressed toggle.
 *
 * @param {Props} props - The component props.
 * @prop {string} id - The id of the item.
 * @prop {number} value - The value of the item.
 * @prop {string} label - The label of the item.
 * @prop {string} backgroundColor - The background color of the item.
 * @prop {string} color - The color of the item.
 * @prop {string} height - Height of the legendItem.
 * @prop {boolean} isEmpty - Whether the item is a placeholder with no data.
 * @prop {boolean} isActive - Whether the toggle is pressed, unset when the item is not a toggle.
 * @prop {boolean} isDimmed - Whether the item is faded.
 * @prop {boolean} showValue - Whether the value text is rendered inside the segment.
 * @prop {boolean} isLoading - Whether the segment shows a loading shimmer instead of its color.
 * @prop {() => void} onClick - The function to call when the item is clicked.
 */
export const Item: React.FC<Props> = ({
  value,
  label,
  backgroundColor,
  color,
  onClick,
  id,
  height = DEFAULT_ITEM_HEIGHT,
  isEmpty = false,
  isActive,
  isDimmed = false,
  showValue = true,
  isLoading = false,
}) => {
  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onClick?.(id);
    }
  };

  return (
    <Tooltip content={label} position="top" distance={4} enableFlip>
      <Container
        value={value}
        data-value={value}
        $backgroundColor={backgroundColor}
        $color={color}
        $height={height}
        $isEmpty={isEmpty}
        $isActive={isActive}
        $isDimmed={isDimmed}
        $isLoading={isLoading}
        onClick={onClick ? () => onClick(id) : undefined}
        onKeyDown={onClick ? onKeyDown : undefined}
        role={onClick ? "button" : undefined}
        tabIndex={onClick ? 0 : undefined}
        aria-pressed={onClick ? isActive : undefined}
        aria-label={`LegendItem-${id}`}
      >
        {showValue ? value : null}
      </Container>
    </Tooltip>
  );
};

const shimmer = keyframes`
  from {
    background-position: 100% 0;
  }
  to {
    background-position: -100% 0;
  }
`;

/**
 * The shimmer of a PatternFly skeleton, in its colors, as the background of a segment. It stands
 * still for users who prefer reduced motion.
 */
const loadingStyle = css`
  background: linear-gradient(
      90deg,
      var(--pf-t--global--background--color--primary--default) 25%,
      var(--pf-t--global--background--color--secondary--hover) 50%,
      var(--pf-t--global--background--color--primary--default) 75%
    )
    0 0 / 200% 100%;
  color: var(--pf-t--global--text--color--regular);
  animation: ${shimmer} 3s linear infinite;

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

/**
 * Styled container for the legend item.
 *
 * @param {Props} props - The component props.
 * @prop {number} value - The value of the item.
 * @prop {string} $backgroundColor - The background color of the item.
 * @prop {string} $color - The color of the item.
 * @prop {string} $height - Height of the legendItem.
 * @prop {boolean} $isEmpty - Whether the item is a placeholder with no data.
 * @prop {boolean} $isActive - Whether the item is part of the active filters.
 * @prop {boolean} $isDimmed - Whether the item is faded.
 * @prop {boolean} $isLoading - Whether the item shows a loading shimmer.
 * @prop {() => void} onClick - The function to call when the item is clicked.
 */
export const Container = styled.div<{
  value: number;
  $backgroundColor: string;
  $color?: string;
  $height?: string;
  $isEmpty?: boolean;
  $isActive?: boolean;
  $isDimmed?: boolean;
  $isLoading?: boolean;
  onClick?: () => void;
}>`
  background-color: ${(p) => p.$backgroundColor};
  color: ${(p) => p.$color || "white"};
  flex-basis: auto;
  flex-grow: ${(p) => (p.$isEmpty ? 1 : p.value)};
  flex-shrink: ${(p) => (p.$isEmpty ? 1 : p.value)};
  height: ${(p) => p.$height};
  text-align: center;
  line-height: ${(p) => p.$height};
  padding: 0 8px;
  opacity: ${(p) => (p.$isDimmed ? 0.35 : 1)};
  font-weight: ${(p) => (p.$isActive ? "bold" : "inherit")};
  cursor: ${(p) => (p.onClick ? "pointer" : "inherit")};

  &:focus-visible {
    outline: 2px solid var(--pf-t--global--border--color--clicked);
    outline-offset: -2px;
  }
  user-select: none;

  ${(p) => p.$isLoading && loadingStyle}
`;
