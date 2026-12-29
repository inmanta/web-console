import React, { useCallback, useContext, useEffect, useState } from "react";
import {
  Alert,
  AlertActionCloseButton,
  AlertActionLink,
  AlertGroup,
  Button,
  Dropdown,
  DropdownGroup,
  DropdownItem,
  DropdownList,
  MenuToggle,
  Slider,
  ToggleGroup,
  ToggleGroupItem,
  Tooltip,
} from "@patternfly/react-core";
import { CompressIcon } from "@patternfly/react-icons/dist/esm/icons/compress-icon";
import { ExpandArrowsAltIcon } from "@patternfly/react-icons/dist/esm/icons/expand-arrows-alt-icon";
import { ExpandIcon } from "@patternfly/react-icons/dist/esm/icons/expand-icon";
import { MinusIcon } from "@patternfly/react-icons/dist/esm/icons/minus-icon";
import { PlusIcon } from "@patternfly/react-icons/dist/esm/icons/plus-icon";
import { ReplyIcon } from "@patternfly/react-icons/dist/esm/icons/reply-icon";
import { SitemapIcon } from "@patternfly/react-icons/dist/esm/icons/sitemap-icon";
import { useReactFlow, useViewport } from "@xyflow/react";
import { words } from "@inmanta/web-console-core";
import { applyLayeredLayout, getShapeName, LayoutDirection } from "../Data/Helpers";
import { ComposerContext } from "../Data/context";
import {
  MIN_ZOOM,
  MAX_ZOOM,
  SLIDER_MIN,
  SLIDER_MAX,
  ZOOM_TO_FIT_PADDING,
  ZOOM_TO_FIT_PADDING_BUTTON,
} from "../config";
import { ZoomControlsContainer, ZoomControlsStrip } from "./zoomControls.styles";

const isMac = /Mac|iPhone|iPad/.test(navigator.userAgent);

/**
 * The undo and redo shortcuts: the message of their label in the tooltips, and their
 * `aria-keyshortcuts`.
 */
const shortcuts = {
  undo: {
    label: isMac
      ? "instanceComposer.history.undo.shortcut.mac"
      : "instanceComposer.history.undo.shortcut",
    aria: "Control+Z Meta+Z",
  },
  redo: {
    label: isMac
      ? "instanceComposer.history.redo.shortcut.mac"
      : "instanceComposer.history.redo.shortcut",
    aria: "Control+Shift+Z Control+Y Meta+Shift+Z",
  },
} as const;

/**
 * The toolbar under the canvas: undo and redo, arrange the layout, full screen, fit to screen, and
 * zoom.
 */
export const ZoomControls: React.FC = () => {
  const { canvasState, canvasActions, history, activeShape } = useContext(ComposerContext);
  const { zoomTo, fitView } = useReactFlow();
  const { zoom } = useViewport();
  const [isFullscreen, setIsFullscreen] = useState(!!document.fullscreenElement);
  const [isArrangeOpen, setIsArrangeOpen] = useState(false);
  const [direction, setDirection] = useState<LayoutDirection>("LR");
  // The step of the last Arrange: its toast offers to undo it until another step follows.
  const [arrangeStepId, setArrangeStepId] = useState<number | null>(null);

  const zoomPercentage = Math.round(zoom * 100);
  const sliderValue = Math.max(SLIDER_MIN, Math.min(SLIDER_MAX, zoomPercentage));

  useEffect(() => {
    const handleFullscreenChange = () => setIsFullscreen(!!document.fullscreenElement);

    document.addEventListener("fullscreenchange", handleFullscreenChange);

    return () => document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

  const handleFullscreenToggle = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
    } else if (document.exitFullscreen) {
      document.exitFullscreen();
    }
  };

  const handleFitToScreen = () => {
    fitView({
      padding: { x: `${ZOOM_TO_FIT_PADDING_BUTTON}px`, y: "40px" },
      maxZoom: 1,
      duration: 200,
    });
  };

  const handleZoom = (increment: number) => {
    zoomTo(Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, zoom + increment)), { duration: 100 });
  };

  const arrange = useCallback(
    (rootId?: string) => {
      setArrangeStepId(
        canvasActions.applyChange(() => applyLayeredLayout(canvasState, direction, rootId))
      );
      setIsArrangeOpen(false);

      if (!rootId) {
        // Fits the view on the next frame, once React Flow has moved the cards
        requestAnimationFrame(() =>
          fitView({ padding: ZOOM_TO_FIT_PADDING, maxZoom: 1, duration: 300 })
        );
      }
    },
    [canvasState, canvasActions, direction, fitView]
  );

  if (arrangeStepId !== null && arrangeStepId !== history.lastStepId) {
    setArrangeStepId(null);
  }

  const fullscreenLabel = isFullscreen
    ? words("instanceComposer.zoomHandler.fullscreen.exit")
    : words("instanceComposer.zoomHandler.fullscreen.toggle");

  return (
    <ZoomControlsStrip>
      <ZoomControlsContainer>
        <Tooltip
          content={words("instanceComposer.history.undo.tooltip")(words(shortcuts.undo.label))}
          aria="none"
        >
          <Button
            className="toolbar-control history-control"
            variant="control"
            icon={<ReplyIcon />}
            onClick={history.undo}
            // Keeps the name when the label hides on a narrow canvas.
            aria-label={words("instanceComposer.history.undo")}
            aria-keyshortcuts={shortcuts.undo.aria}
            data-testid="undo"
            isAriaDisabled={!history.canUndo}
          >
            <span className="history-label">{words("instanceComposer.history.undo")}</span>
          </Button>
        </Tooltip>
        <Tooltip
          content={words("instanceComposer.history.redo.tooltip")(words(shortcuts.redo.label))}
          aria="none"
        >
          <Button
            className="toolbar-control history-control"
            variant="control"
            icon={<ReplyIcon className="mirrored-icon" />}
            onClick={history.redo}
            aria-label={words("instanceComposer.history.redo")}
            aria-keyshortcuts={shortcuts.redo.aria}
            data-testid="redo"
            isAriaDisabled={!history.canRedo}
          >
            <span className="history-label">{words("instanceComposer.history.redo")}</span>
          </Button>
        </Tooltip>
        <span className="toolbar-divider" aria-hidden />
        <Dropdown
          isOpen={isArrangeOpen}
          onOpenChange={setIsArrangeOpen}
          popperProps={{ direction: "up", position: "start" }}
          toggle={(toggleRef) => (
            <MenuToggle
              ref={toggleRef}
              className="toolbar-control"
              variant="plainText"
              icon={<SitemapIcon />}
              isExpanded={isArrangeOpen}
              onClick={() => setIsArrangeOpen(!isArrangeOpen)}
              data-testid="arrange-toggle"
              // Keeps the name when the label hides on a narrow canvas.
              aria-label={words("instanceComposer.arrange")}
            >
              <span className="arrange-label">{words("instanceComposer.arrange")}</span>
            </MenuToggle>
          )}
        >
          <DropdownList>
            <DropdownItem
              description={words("instanceComposer.arrange.all.description")}
              onClick={() => arrange()}
            >
              {words("instanceComposer.arrange.all")}
            </DropdownItem>
            <DropdownItem
              isDisabled={!activeShape}
              description={
                activeShape
                  ? words("instanceComposer.arrange.below.description")
                  : words("instanceComposer.arrange.below.disabled")
              }
              onClick={() => activeShape && arrange(activeShape.id)}
            >
              {activeShape
                ? words("instanceComposer.arrange.below")(getShapeName(activeShape))
                : words("instanceComposer.arrange.below.noSelection")}
            </DropdownItem>
          </DropdownList>
          <DropdownGroup label={words("instanceComposer.arrange.direction")} labelHeadingLevel="h3">
            <ToggleGroup
              isCompact
              aria-label={words("instanceComposer.arrange.direction")}
              style={{
                padding: "0 var(--pf-t--global--spacer--md) var(--pf-t--global--spacer--sm)",
              }}
            >
              <ToggleGroupItem
                text={words("instanceComposer.arrange.leftToRight")}
                isSelected={direction === "LR"}
                onChange={() => setDirection("LR")}
              />
              <ToggleGroupItem
                text={words("instanceComposer.arrange.topToBottom")}
                isSelected={direction === "TB"}
                onChange={() => setDirection("TB")}
              />
            </ToggleGroup>
          </DropdownGroup>
        </Dropdown>
        <span className="toolbar-divider" aria-hidden />
        <Tooltip content={fullscreenLabel} aria="none">
          <Button
            className="toolbar-control"
            variant="control"
            icon={isFullscreen ? <CompressIcon /> : <ExpandIcon />}
            onClick={handleFullscreenToggle}
            aria-label={fullscreenLabel}
            data-testid="fullscreen"
          />
        </Tooltip>
        <Tooltip content={words("instanceComposer.zoomHandler.zoomToFit")} aria="none">
          <Button
            className="toolbar-control"
            variant="control"
            icon={<ExpandArrowsAltIcon />}
            onClick={handleFitToScreen}
            aria-label={words("instanceComposer.zoomHandler.zoomToFit")}
            data-testid="fit-to-screen"
          />
        </Tooltip>
        <span className="toolbar-divider" aria-hidden />
        <Tooltip content={words("instanceComposer.zoomHandler.zoomOut")} aria="none">
          <Button
            className="toolbar-control"
            variant="control"
            icon={<MinusIcon />}
            onClick={() => handleZoom(-0.1)}
            aria-label={words("instanceComposer.zoomHandler.zoomOut")}
            data-testid="zoom-out"
            isDisabled={zoom <= MIN_ZOOM}
          />
        </Tooltip>
        <Slider
          className="zoom-slider"
          min={SLIDER_MIN}
          max={SLIDER_MAX}
          value={sliderValue}
          showBoundaries={false}
          thumbAriaLabel={words("instanceComposer.zoomHandler.zoom")}
          thumbAriaValueText={`${zoomPercentage}%`}
          onChange={(_event, value) => zoomTo(value / 100)}
          data-testid="slider-input"
        />
        <output className="zoom-percentage" data-testid="slider-output">
          {zoomPercentage}%
        </output>
        <Tooltip content={words("instanceComposer.zoomHandler.zoomIn")} aria="none">
          <Button
            className="toolbar-control"
            variant="control"
            icon={<PlusIcon />}
            onClick={() => handleZoom(0.1)}
            aria-label={words("instanceComposer.zoomHandler.zoomIn")}
            data-testid="zoom-in"
            isDisabled={zoom >= MAX_ZOOM}
          />
        </Tooltip>
        {arrangeStepId !== null && arrangeStepId === history.lastStepId && (
          <AlertGroup isToast isLiveRegion>
            <Alert
              variant="success"
              title={words("instanceComposer.arrange.done.title")}
              timeout={8000}
              onTimeout={() => setArrangeStepId(null)}
              actionClose={<AlertActionCloseButton onClose={() => setArrangeStepId(null)} />}
              actionLinks={
                <AlertActionLink onClick={history.undo}>
                  {words("instanceComposer.arrange.undo")}
                </AlertActionLink>
              }
            >
              {words("instanceComposer.arrange.done.body")}
            </Alert>
          </AlertGroup>
        )}
      </ZoomControlsContainer>
    </ZoomControlsStrip>
  );
};
