import { InstanceAttributeModel } from "@inmanta/web-console-core";
import { isEqual } from "@inmanta/web-console-core/Language/collection";
import { Point, ServiceEntityShape } from "../ServiceEntityShape";

/**
 * The parts of a shape that canvas changes write. The rest is fixed when the shape is created.
 */
interface ShapeState {
  serviceModel: ServiceEntityShape["serviceModel"];
  connections: Map<string, string[]>;
  instanceAttributes: InstanceAttributeModel;
  sanitizedAttrs: InstanceAttributeModel;
  hasAttributeValidationErrors: boolean;
  isLayersCollapsed: boolean;
  isMarkedForDeletion: boolean;
  isHidden: boolean;
  parentIds: Set<string>;
  position: Point;
}

/**
 * The shapes on the canvas at one moment, in their order, each with a copy of its state.
 */
export type CanvasSnapshot = Array<[ServiceEntityShape, ShapeState]>;

/**
 * Copies the state of every shape on the canvas. The shapes are changed in place, so the snapshot
 * keeps copies, not the shapes' own maps, sets and attributes.
 *
 * @param canvasState - The shapes on the canvas
 * @returns The snapshot of the canvas
 */
export const takeSnapshot = (canvasState: Map<string, ServiceEntityShape>): CanvasSnapshot =>
  Array.from(canvasState.values(), (shape) => [
    shape,
    {
      serviceModel: shape.serviceModel,
      connections: new Map(Array.from(shape.connections, ([type, ids]) => [type, [...ids]])),
      instanceAttributes: structuredClone(shape.instanceAttributes),
      sanitizedAttrs: structuredClone(shape.sanitizedAttrs),
      hasAttributeValidationErrors: shape.hasAttributeValidationErrors,
      isLayersCollapsed: shape.isLayersCollapsed,
      isMarkedForDeletion: shape.isMarkedForDeletion,
      isHidden: shape.isHidden,
      parentIds: new Set(shape.parentIds),
      position: shape.getPosition(),
    },
  ]);

/** A shape's state with its map and set as arrays, which isEqual compares. */
const comparableState = ({ connections, parentIds, ...state }: ShapeState) => ({
  ...state,
  connections: Array.from(connections),
  parentIds: Array.from(parentIds),
});

/**
 * Whether two snapshots hold the same shapes, in the same order, with the same state.
 *
 * @param first - A snapshot
 * @param second - The snapshot to compare it with
 * @returns true if the snapshots are the same
 */
export const isSameSnapshot = (first: CanvasSnapshot, second: CanvasSnapshot): boolean =>
  first.length === second.length &&
  first.every(
    ([shape, state], index) =>
      shape === second[index][0] &&
      isEqual(comparableState(state), comparableState(second[index][1]))
  );

/**
 * Puts the canvas back as it was in a snapshot: writes the state back into the same shape objects,
 * and returns the shapes the canvas had. A shape keeps its object, so the cards and React Flow keep
 * their measured sizes. The shapes take over the snapshot's maps and sets: restore a snapshot once.
 *
 * @param snapshot - The snapshot to restore
 * @returns The new canvas state
 */
export const restoreSnapshot = (snapshot: CanvasSnapshot): Map<string, ServiceEntityShape> =>
  new Map(
    snapshot.map(([shape, { position, ...state }]) => {
      Object.assign(shape, state);
      shape.setPosition(position.x, position.y);

      return [shape.id, shape];
    })
  );
