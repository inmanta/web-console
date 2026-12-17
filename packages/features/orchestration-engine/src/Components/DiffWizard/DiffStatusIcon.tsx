import React from "react";
import styled, { css } from "styled-components";
import { Diff } from "@inmanta/web-console-core";
import { DIFF_STATUS_ICONS } from "./DiffStatusIcons";
import { DIFF_STATUS_COLOR_GROUPS, DiffStatusColorGroup } from "./types";

/**
 * The icon color of each color group. PatternFly has no token for blue that switches between
 * blue-50 and blue-40 with the theme, so blue sets its dark theme color itself.
 */
const ICON_COLORS: Record<DiffStatusColorGroup, { color: string; darkColor?: string }> = {
  orange: { color: "var(--pf-t--global--icon--color--severity--important--default)" },
  blue: { color: "var(--pf-t--color--blue--50)", darkColor: "var(--pf-t--color--blue--40)" },
  green: { color: "var(--pf-t--global--icon--color--status--success--default)" },
};

/**
 * The icon of a diff status, colored like its status group, centered on the text line. Screen
 * readers skip it, so it goes next to the status name or under a header that has it.
 *
 * @prop {Diff.Status} status - The diff status of the resource
 *
 * @returns {React.FC<{ status: Diff.Status }>} The status icon
 */
export const DiffStatusIcon: React.FC<{ status: Diff.Status }> = ({ status }) => {
  const StatusIcon = DIFF_STATUS_ICONS[status];

  return (
    <IconBox
      $colorGroup={DIFF_STATUS_COLOR_GROUPS[status]}
      aria-hidden
      data-testid={`DiffStatusIcon-${status}`}
    >
      <StatusIcon />
    </IconBox>
  );
};

const IconBox = styled.span<{ $colorGroup: DiffStatusColorGroup }>`
  display: flex;
  align-items: center;
  height: 1lh;
  padding-inline: 2px;
  font-size: var(--pf-t--global--icon--size--font--body--default);
  color: ${({ $colorGroup }) => ICON_COLORS[$colorGroup].color};

  ${({ $colorGroup }) => {
    const { darkColor } = ICON_COLORS[$colorGroup];

    return (
      darkColor &&
      css`
        html[data-theme="dark"] & {
          color: ${darkColor};
        }
      `
    );
  }}
`;
