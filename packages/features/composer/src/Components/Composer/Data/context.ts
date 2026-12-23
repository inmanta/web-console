import { createContext, Dispatch, MutableRefObject, SetStateAction } from "react";
import {
  ServiceInstanceModel,
  ServiceModel,
  ServiceOrderItemRequest,
} from "@inmanta/web-console-core";
import { Inventories } from "@inmanta/web-console-core/Queries/Slices/ServiceInstance";
import { RelationsDictionary } from "./Helpers/createRelationsDictionary";
import { ServiceEntityShape } from "./ServiceEntityShape";

/**
 * What can be dragged from the palette onto the canvas: a new entity, or an existing
 * instance from the inventory.
 */
export type PaletteItem =
  | {
      kind: "new";
      serviceModel: ServiceModel | ServiceModel["embedded_entities"][number];
      entityType: "core" | "embedded";
    }
  | {
      kind: "inventory";
      instance: Inventories[string][number];
      serviceModel: ServiceModel;
    };

/**
 * Changes to the shapes on the canvas. Each one updates the shapes and re-renders the canvas.
 *
 * The canvas state is a map of ServiceEntityShape objects that are changed in place. The domain
 * code (connections, layers, layouts, validation, order items) works on the shapes themselves,
 * and the shapes refer to each other by id. A shape keeps its object for as long as it is on the
 * canvas: the cards render the shape itself (`data.shape`), and React Flow keeps a card's measured
 * size by its id. The rules:
 *
 * - React only sees a change when the map is replaced. A change to what the cards show or to the
 *   order (connections, attributes, layers, a layout) is followed by a new map: through one of these
 *   actions, `applyChange()` to change shapes in place, or `setCanvasState` (EntityForm). Each new
 *   map derives the cards again (Canvas) and recomputes the order items (useServiceOrderItems).
 * - Moving or measuring a card is written to its shape without a new map (Canvas' onNodesChange).
 *   React Flow already shows the change and the order doesn't depend on it, so a pointer move
 *   doesn't derive every card and order item again.
 * - Every change can be undone: the actions record the canvas in the history before they change
 *   it, and so do the moves and the attribute edits (CanvasHistory).
 *
 * Keep the shapes mutable as a whole: copying some of them on a change would leave the other
 * shapes and the cards holding the old objects.
 */
export interface CanvasActions {
  /** Puts new shapes on the canvas. */
  addShapes: (shapes: Map<string, ServiceEntityShape>) => void;

  /**
   * Takes a shape off the canvas, an instance together with its embedded entities. Nothing is
   * sent to the orchestrator for it: the shape only leaves the canvas and the order, so an
   * existing instance is kept.
   */
  removeShape: (shape: ServiceEntityShape) => void;

  /**
   * Stages an existing instance to be deleted on deploy, or undoes that. The card stays on
   * the canvas, marked, with its embedded entities, so the delete can still be undone.
   */
  markShapeForDeletion: (shape: ServiceEntityShape, marked: boolean) => void;

  /** Connects two shapes, if their relation allows it. */
  connectShapes: (source: ServiceEntityShape, target: ServiceEntityShape) => void;

  /** Disconnects two shapes, if their relation allows it. */
  disconnectShapes: (source: ServiceEntityShape, target: ServiceEntityShape) => void;

  /**
   * Changes shapes in place, such as their positions or layers, as one step of the history, and
   * re-renders the canvas. A change that leaves the canvas as it was adds no step.
   *
   * @returns The id of the step, or null if nothing changed
   */
  applyChange: (change: () => void) => number | null;
}

/**
 * The undo and redo history of the canvas changes (useCanvasHistory).
 */
export interface CanvasHistory {
  /**
   * Records the canvas as it is now, as the step undo goes back to: call it right before a change.
   * A change with the same `mergeKey` as the step before it joins that step, so typing in one
   * field is undone at once.
   *
   * @returns The id of the step
   */
  record: (mergeKey?: string) => number;

  /**
   * Runs a change to the shapes and records the canvas from before it as a step, unless the
   * change left the canvas as it was.
   *
   * @returns The id of the step, or null if nothing changed
   */
  track: (change: () => void) => number | null;
  undo: () => void;
  redo: () => void;

  /** Forgets every step, for a canvas that starts over. */
  clear: () => void;
  canUndo: boolean;
  canRedo: boolean;

  /** The id of the step undo goes back to, if any. */
  lastStepId: number | null;

  /**
   * Counts the undos and redos. What copies a shape's state, like the attribute form, loads that
   * state again when it changes.
   */
  restoreCount: number;
}

/**
 * Shape of the shared Composer React context.
 */
interface ComposerContextInterface {
  relationsDictionary: RelationsDictionary;
  canvasState: Map<string, ServiceEntityShape>;
  setCanvasState: Dispatch<SetStateAction<Map<string, ServiceEntityShape>>>;
  canvasActions: CanvasActions;
  history: CanvasHistory;
  activeShape: ServiceEntityShape | null;
  setActiveShape: (shape: ServiceEntityShape | null) => void;

  /** The palette item being dragged onto the canvas, if any. */
  draggedItemRef: MutableRefObject<PaletteItem | null>;
  mainService: ServiceModel | null;
  serviceCatalog: ServiceModel[];
  serviceInventories: Inventories | null;

  /** Why the inventory couldn't be fetched, if it failed. */
  inventoriesError: string | null;

  /** Whether the inventory is being fetched. */
  isFetchingInventories: boolean;

  /**
   * Fetches the inventory: the first call starts fetching it, later calls fetch it again. Only the
   * palette's Inventory tab uses it, so the tab calls this when it opens; it isn't polled.
   */
  refetchInventories: () => void;

  /** The instance being edited or viewed; none for a new instance. */
  serviceInstance: ServiceInstanceModel | null;
  editable: boolean;
  serviceOrderItems: Map<string, ServiceOrderItemRequest>;
  hasValidationErrors: boolean;
}

const noop = () => {};

/**
 * Default Composer context value used when no provider is present.
 */
export const composerContext: ComposerContextInterface = {
  relationsDictionary: {},
  canvasState: new Map(),
  setCanvasState: noop,
  canvasActions: {
    addShapes: noop,
    removeShape: noop,
    markShapeForDeletion: noop,
    connectShapes: noop,
    disconnectShapes: noop,
    applyChange: () => null,
  },
  history: {
    record: () => 0,
    track: () => null,
    undo: noop,
    redo: noop,
    clear: noop,
    canUndo: false,
    canRedo: false,
    lastStepId: null,
    restoreCount: 0,
  },
  activeShape: null,
  setActiveShape: noop,
  draggedItemRef: { current: null },
  mainService: null,
  serviceCatalog: [],
  serviceInventories: null,
  inventoriesError: null,
  isFetchingInventories: false,
  refetchInventories: noop,
  serviceInstance: null,
  editable: false,
  serviceOrderItems: new Map(),
  hasValidationErrors: false,
};

export const ComposerContext = createContext(composerContext);
