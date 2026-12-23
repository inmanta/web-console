/* istanbul ignore file */
import React, { useCallback, useMemo, useRef, useState } from "react";
import { ReactFlowProvider } from "@xyflow/react";
import {
  ServiceInstanceModel,
  ServiceModel,
  ServiceOrderItemRequest,
} from "@inmanta/web-console-core";
import { Inventories } from "@inmanta/web-console-core/Queries/Slices/ServiceInstance";
import { createRelationsDictionary } from "../Data/Helpers";
import { useCanvasActions, useCanvasHistory, useHistoryShortcuts } from "../Data/Hooks";
import { ServiceEntityShape } from "../Data/ServiceEntityShape";
import { ComposerContext, composerContext, PaletteItem } from "../Data/context";
import { serviceCatalog as defaultCatalog } from "./serviceModels";

interface Props {
  /** The shapes on the canvas when it opens. */
  shapes?: Map<string, ServiceEntityShape>;
  serviceCatalog?: ServiceModel[];
  serviceInventories?: Inventories | null;

  /** Why the inventory couldn't be fetched, as the Composer gets it from its query. */
  inventoriesError?: string | null;
  isFetchingInventories?: boolean;
  refetchInventories?: () => void;
  editable?: boolean;

  /** The selected shape when the canvas opens. */
  activeShapeId?: string;

  /** The instance the composer edits or shows, like the composer page provides it. */
  serviceInstance?: ServiceInstanceModel | null;

  /** The order the canvas would deploy; by default none, as the composer derives it. */
  serviceOrderItems?: Map<string, ServiceOrderItemRequest>;
  children: React.ReactNode;
}

/**
 * The composer's context for its component tests, like the Composer provides it, without the
 * queries: the canvas state, the selection, the real canvas actions and history, and React Flow.
 */
export const ComposerTestProvider: React.FC<Props> = ({
  shapes = new Map(),
  serviceCatalog = defaultCatalog,
  serviceInventories = null,
  inventoriesError = null,
  isFetchingInventories = false,
  refetchInventories = composerContext.refetchInventories,
  editable = true,
  activeShapeId: initialActiveShapeId,
  serviceInstance = null,
  serviceOrderItems = composerContext.serviceOrderItems,
  children,
}) => {
  const relationsDictionary = useMemo(
    () => createRelationsDictionary(serviceCatalog),
    [serviceCatalog]
  );
  const [canvasState, setCanvasState] = useState(shapes);
  const [activeShapeId, setActiveShapeId] = useState(initialActiveShapeId ?? null);
  const draggedItemRef = useRef<PaletteItem | null>(null);
  const history = useCanvasHistory({ canvasState, setCanvasState });

  useHistoryShortcuts(history);

  const canvasActions = useCanvasActions({
    canvasState,
    setCanvasState,
    relationsDictionary,
    serviceCatalog,
    record: history.record,
    track: history.track,
  });
  const activeShape = (activeShapeId && canvasState.get(activeShapeId)) || null;
  const setActiveShape = useCallback(
    (shape: ServiceEntityShape | null) => setActiveShapeId(shape ? shape.id : null),
    []
  );

  const value = {
    ...composerContext,
    relationsDictionary,
    serviceCatalog,
    serviceInventories,
    inventoriesError,
    isFetchingInventories,
    refetchInventories,
    editable,
    canvasState,
    setCanvasState,
    canvasActions,
    history,
    activeShape,
    setActiveShape,
    draggedItemRef,
    mainService: serviceCatalog[0] ?? null,
    serviceInstance,
    serviceOrderItems,
  };

  return (
    <ComposerContext.Provider value={value}>
      <ReactFlowProvider>{children}</ReactFlowProvider>
    </ComposerContext.Provider>
  );
};

/**
 * Defines the browser APIs the composer canvas needs that happy-dom doesn't support:
 * React Flow observes the canvas size, and the composer can go fullscreen.
 */
export function defineCanvasTestObjects() {
  Object.defineProperty(document.documentElement, "requestFullscreen", {
    writable: true,
    value: vi.fn(),
  });
  Object.defineProperty(document, "exitFullscreen", {
    writable: true,
    value: vi.fn(),
  });
  Object.defineProperty(window, "ResizeObserver", {
    writable: true,
    value: vi.fn().mockImplementation(function () {
      return {
        disconnect: vi.fn(),
        observe: vi.fn(),
        unobserve: vi.fn(),
      };
    }),
  });
}

/** The size of every element in the canvas tests: a card's width, and about a card's height. */
const ELEMENT_SIZE = { width: 280, height: 80 };

/**
 * Lays out the canvas in the component tests, as far as React Flow needs. happy-dom has no layout:
 * every element is 0 by 0, so React Flow would never measure a card and keep them all hidden.
 * Every element gets a size instead, and the ResizeObserver reports each element it observes once
 * with that size, the way React Flow measures its cards and the zoom area. SVG text gets a box
 * too, for the lines' labels.
 */
export function defineReactFlowTestObjects() {
  class ImmediateResizeObserver {
    private readonly callback: ResizeObserverCallback;

    constructor(callback: ResizeObserverCallback) {
      this.callback = callback;
    }

    observe(target: Element) {
      const contentRect = { x: 0, y: 0, ...ELEMENT_SIZE };

      this.callback([{ target, contentRect } as ResizeObserverEntry], this);
    }

    unobserve() {
      return undefined;
    }

    disconnect() {
      return undefined;
    }
  }

  Object.defineProperty(window, "ResizeObserver", {
    writable: true,
    configurable: true,
    value: ImmediateResizeObserver,
  });
  Object.defineProperties(HTMLElement.prototype, {
    offsetWidth: {
      configurable: true,
      get() {
        return ELEMENT_SIZE.width;
      },
    },
    offsetHeight: {
      configurable: true,
      get() {
        return ELEMENT_SIZE.height;
      },
    },
  });
  Object.defineProperty(SVGElement.prototype, "getBBox", {
    writable: true,
    configurable: true,
    value: () => ({ x: 0, y: 0, ...ELEMENT_SIZE }),
  });
  Object.defineProperty(document.documentElement, "requestFullscreen", {
    writable: true,
    configurable: true,
    value: vi.fn(),
  });
}
