import styled from "styled-components";
import { LEFT_SIDEBAR_WIDTH, RIGHT_SIDEBAR_OFFSET } from "../config";

export const ZoomControlsContainer = styled.div`
  pointer-events: auto;
  max-width: 100%;
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  align-items: center;
  gap: 0.375rem;
  padding: 0.375rem 1rem;
  background-color: var(--pf-t--global--background--color--primary--default);
  border-radius: var(--pf-t--global--border--radius--pill);
  filter: drop-shadow(0.05rem 0.2rem 0.2rem var(--pf-t--global--box-shadow--color--100));

  --toolbar-control--size: var(--pf-t--global--spacer--xl);
  --toolbar-control--padding-block: calc((var(--toolbar-control--size) - 1lh) / 2);

  .pf-v6-c-button.toolbar-control {
    --pf-v6-c-button--AlignItems: center;
    --pf-v6-c-button--PaddingBlockStart: var(--toolbar-control--padding-block);
    --pf-v6-c-button--PaddingBlockEnd: var(--toolbar-control--padding-block);
    --pf-v6-c-button--m-control--PaddingInlineStart: 0;
    --pf-v6-c-button--m-control--PaddingInlineEnd: 0;
  }

  // Undo and Redo show a label next to their icon, so they get a text button's padding.
  .pf-v6-c-button.toolbar-control.history-control {
    --pf-v6-c-button--m-control--PaddingInlineStart: var(--pf-t--global--spacer--sm);
    --pf-v6-c-button--m-control--PaddingInlineEnd: var(--pf-t--global--spacer--sm);
  }

  // Redo uses the Undo arrow, pointing the other way.
  .mirrored-icon {
    transform: scaleX(-1);
  }

  .pf-v6-c-menu-toggle.toolbar-control {
    --pf-v6-c-menu-toggle--PaddingBlockStart: var(--toolbar-control--padding-block);
    --pf-v6-c-menu-toggle--PaddingBlockEnd: var(--toolbar-control--padding-block);
  }

  .toolbar-divider {
    width: 1px;
    height: var(--pf-t--global--spacer--lg);
    margin: 0 var(--pf-t--global--spacer--xs);
    background: var(--pf-t--global--border--color--default);
  }

  // Fits the slider in the height of a control: PatternFly's slider leaves room above and below
  // its rail for ticks and labels, which the toolbar doesn't show.
  .zoom-slider {
    --pf-v6-c-slider__rail--PaddingBlockStart: var(--pf-t--global--spacer--sm);
    --pf-v6-c-slider__rail--PaddingBlockEnd: var(--pf-t--global--spacer--sm);
    --pf-v6-c-slider__thumb--InsetBlockStart: calc(
      var(--pf-v6-c-slider__rail-track--Height) / 2 + var(--pf-t--global--spacer--sm)
    );
    width: 6rem;
    margin-inline: var(--pf-t--global--spacer--sm);
  }

  .zoom-percentage {
    min-width: 2.5rem;
    color: var(--pf-t--global--text--color--subtle);
    font-size: var(--pf-t--global--font--size--body--sm);
    text-align: right;
  }
`;

/**
 * The strip of the canvas the toolbar sits in: between the palette and the details panel, so the
 * toolbar never overlaps them. The toolbar fits its controls to the strip's width (a container
 * query), so a narrow canvas drops the slider first, then the dividers and the button labels,
 * then the zoom percentage, then the Undo and Redo buttons, which have their shortcuts. The strip
 * itself lets clicks through to the canvas.
 */
export const ZoomControlsStrip = styled.div`
  position: absolute;
  bottom: 25px;
  left: ${LEFT_SIDEBAR_WIDTH}px;
  right: ${RIGHT_SIDEBAR_OFFSET}px;
  display: flex;
  justify-content: center;
  padding-inline: var(--pf-t--global--spacer--sm);
  pointer-events: none;
  container: zoom-strip / inline-size;
  z-index: 10;

  // Breakpoints sit just above the toolbar's width at each step plus the strip's padding (about 41,
  // 34, 22 and 19rem).
  @container zoom-strip (max-width: 42.5rem) {
    .zoom-slider {
      display: none;
    }
  }

  @container zoom-strip (max-width: 35rem) {
    .arrange-label,
    .history-label,
    .toolbar-divider {
      display: none;
    }

    .pf-v6-c-button.toolbar-control.history-control {
      --pf-v6-c-button--m-control--PaddingInlineStart: 0;
      --pf-v6-c-button--m-control--PaddingInlineEnd: 0;
    }

    ${ZoomControlsContainer} {
      padding-inline: var(--pf-t--global--spacer--sm);
    }
  }

  @container zoom-strip (max-width: 23.5rem) {
    .zoom-percentage {
      display: none;
    }
  }

  @container zoom-strip (max-width: 20.5rem) {
    .history-control {
      display: none;
    }
  }
`;
