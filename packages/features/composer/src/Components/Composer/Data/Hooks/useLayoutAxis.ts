import { useCallback, useMemo, useRef } from "react";
import {
  CardBox,
  getLayoutAxis,
  getCanvasConnections,
  getShapeDimensions,
  LayoutAxis,
} from "../Helpers";
import { Point, ServiceEntityShape } from "../ServiceEntityShape";
import { MAX_HISTORY_STEPS } from "./useCanvasHistory";

/** The most layouts kept to find the axis of a layout an undo or redo puts back. */
const MAX_KNOWN_LAYOUTS = 2 * MAX_HISTORY_STEPS;

/**
 * The layout the axis was last read from, to tell whether the canvas still has that layout.
 */
interface LastReadLayout {
  /** The axis read from this layout */
  axis: LayoutAxis;

  /** The ids of the connections, in order */
  connectionIds: string;

  /** Where each visible card was, moved along by drags */
  positions: Map<string, Point>;
}

/**
 * Reads the axis from where the cards are, and the lines between them.
 */
const readAxis = (
  shapes: ServiceEntityShape[],
  connections: ReturnType<typeof getCanvasConnections>
): LayoutAxis => {
  const boxes = new Map(
    shapes.map((shape): [string, CardBox] => [
      shape.id,
      { ...shape.getPosition(), ...getShapeDimensions(shape) },
    ])
  );

  return getLayoutAxis(
    connections.flatMap((connection): Array<[CardBox, CardBox]> => {
      const source = boxes.get(connection.source);
      const target = boxes.get(connection.target);

      return source && target ? [[source, target]] : [];
    })
  );
};

/**
 * Adds a copy of a layout to the known layouts, dropping the oldest past MAX_KNOWN_LAYOUTS.
 */
const withLayout = (known: LastReadLayout[], layout: LastReadLayout): LastReadLayout[] =>
  [...known, { ...layout, positions: new Map(layout.positions) }].slice(-MAX_KNOWN_LAYOUTS);

/**
 * The direction the canvas is laid out in (getLayoutAxis), read again only when the layout
 * changes: cards placed without a drag (a load, an Arrange, an undo, new cards), a link
 * added or removed, or cards shown or hidden. A drag or an attribute edit keeps it, so
 * dragging a card only moves its own lines, and doesn't turn the other lines of the canvas to
 * the other axis. A layout the canvas had before, like the one an undo puts back, gets the axis
 * it had then.
 *
 * @param canvasState - The shapes on the canvas
 * @returns The layout axis, the callback that tells it a card was dragged, and the one that
 * keeps the layout from before a move
 */
export const useLayoutAxis = (canvasState: Map<string, ServiceEntityShape>) => {
  const lastReadLayout = useRef<LastReadLayout | null>(null);
  const knownLayouts = useRef<LastReadLayout[]>([]);
  const rememberedStepId = useRef<number | null>(null);

  const layoutAxis = useMemo(() => {
    const shapes = Array.from(canvasState.values()).filter((shape) => !shape.isHidden);
    const connections = getCanvasConnections(canvasState);
    const connectionIds = connections.map((connection) => connection.id).join();
    const previous = lastReadLayout.current;
    const isCurrentLayout = (layout: LastReadLayout) =>
      layout.connectionIds === connectionIds &&
      layout.positions.size === shapes.length &&
      shapes.every((shape) => {
        const known = layout.positions.get(shape.id);
        const { x, y } = shape.getPosition();

        return known !== undefined && known.x === x && known.y === y;
      });

    if (previous && isCurrentLayout(previous)) {
      return previous.axis;
    }
    if (previous) {
      knownLayouts.current = withLayout(knownLayouts.current, previous);
    }

    const known = [...knownLayouts.current].reverse().find(isCurrentLayout);
    const axis = known ? known.axis : readAxis(shapes, connections);

    lastReadLayout.current = {
      axis,
      connectionIds,
      positions: new Map(shapes.map((shape) => [shape.id, shape.getPosition()])),
    };

    return axis;
  }, [canvasState]);

  /**
   * Records where a dragged card is now, so the move isn't taken for a new layout.
   */
  const onCardDragged = useCallback((id: string, position: Point) => {
    const positions = lastReadLayout.current?.positions;

    if (positions?.has(id)) {
      positions.set(id, { ...position });
    }
  }, []);

  /**
   * Keeps the layout from before a move, the one undoing the move puts back.
   *
   * @param stepId - The history step of the move: a move that joins a step keeps nothing new
   */
  const rememberLayout = useCallback((stepId: number) => {
    if (lastReadLayout.current && rememberedStepId.current !== stepId) {
      rememberedStepId.current = stepId;
      knownLayouts.current = withLayout(knownLayouts.current, lastReadLayout.current);
    }
  }, []);

  return { layoutAxis, onCardDragged, rememberLayout };
};
