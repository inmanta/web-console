import React, { useId } from "react";
import { IconType } from "react-icons";
import {
  VscCheck,
  VscDiffAdded,
  VscDiffModified,
  VscDiffRemoved,
  VscQuestion,
} from "react-icons/vsc";
import { Diff } from "@inmanta/web-console-core";

/** The VS Code diff icons draw their box from 1 to 14 on a 16 wide canvas; this centers it. */
const BOX_VIEW_BOX = "0.5 0.5 14 14";
const BOX_CENTER = 7.5;

/**
 * A VS Code diff icon with its box centered.
 */
const centered =
  (BoxIcon: IconType): React.FC =>
  () => <BoxIcon viewBox={BOX_VIEW_BOX} />;

interface BoxedGlyphProps {
  Glyph: IconType;

  /** The size of the glyph's 16 wide canvas inside the box, which is 13 wide. */
  size: number;

  /** The center of what the glyph draws, on its 16 wide canvas. */
  glyphCenter: { x: number; y: number };

  /** Cuts the glyph to a circle of this radius on its canvas, to leave out a ring around it. */
  clipRadius?: number;
}

/**
 * The box of the VS Code diff icons with a glyph centered in it, for the statuses that have no
 * boxed VS Code icon.
 */
const BoxedGlyph: React.FC<BoxedGlyphProps> = ({ Glyph, size, glyphCenter, clipRadius }) => {
  const clipId = `clip${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const scale = size / 16;

  return (
    <svg viewBox={BOX_VIEW_BOX} width="1em" height="1em" fill="currentColor" aria-hidden>
      <rect x="1.5" y="1.5" width="12" height="12" rx="2" fill="none" stroke="currentColor" />
      {clipRadius !== undefined && (
        <clipPath id={clipId}>
          <circle cx={BOX_CENTER} cy={BOX_CENTER} r={clipRadius * scale} />
        </clipPath>
      )}
      <g clipPath={clipRadius !== undefined ? `url(#${clipId})` : undefined}>
        <Glyph
          x={BOX_CENTER - glyphCenter.x * scale}
          y={BOX_CENTER - glyphCenter.y * scale}
          size={size}
        />
      </g>
    </svg>
  );
};

/** A check mark in the box. */
const BoxedCheck: React.FC = () => (
  <BoxedGlyph Glyph={VscCheck} size={8.5} glyphCenter={{ x: 8, y: 7.5 }} />
);

/** The question mark of VS Code's question icon in the box, without its ring. */
const BoxedQuestion: React.FC = () => (
  <BoxedGlyph Glyph={VscQuestion} size={14} glyphCenter={{ x: 8, y: 8.25 }} clipRadius={5.5} />
);

/**
 * The icon of each diff status in its label, all in the outlined box of the VS Code diff icons: a
 * dot for modified, a plus for added, a minus for deleted, a question mark for the statuses the
 * diff couldn't be determined for, a check mark for unmodified.
 */
export const DIFF_STATUS_ICONS: Record<Diff.Status, React.FC> = {
  modified: centered(VscDiffModified),
  added: centered(VscDiffAdded),
  deleted: centered(VscDiffRemoved),
  agent_down: BoxedQuestion,
  undefined: BoxedQuestion,
  skipped_for_undefined: BoxedQuestion,
  unmodified: BoxedCheck,
};
