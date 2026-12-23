import { Dispatch, SetStateAction, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CanvasSnapshot, restoreSnapshot, takeSnapshot } from "../Helpers";
import { ServiceEntityShape } from "../ServiceEntityShape";
import { CanvasHistory } from "../context";

/** The most steps undo goes back. */
export const MAX_HISTORY_STEPS = 100;

interface Step {
  id: number;
  snapshot: CanvasSnapshot;

  /** The key of the change that made this step; the next change with the same key joins it. */
  mergeKey?: string;
}

interface UseCanvasHistoryParams {
  canvasState: Map<string, ServiceEntityShape>;
  setCanvasState: Dispatch<SetStateAction<Map<string, ServiceEntityShape>>>;
}

/**
 * The undo and redo history of the canvas. Each step is a snapshot of the canvas before a change
 * (takeSnapshot): a change records the canvas first, undo puts back the last snapshot, redo the
 * one undo took the place of. A new change clears what can be redone.
 */
export const useCanvasHistory = ({
  canvasState,
  setCanvasState,
}: UseCanvasHistoryParams): CanvasHistory => {
  const undoSteps = useRef<Step[]>([]);
  const redoSteps = useRef<Step[]>([]);
  const nextStepId = useRef(1);
  const currentCanvasState = useRef(canvasState);
  const [status, setStatus] = useState({
    canUndo: false,
    canRedo: false,
    lastStepId: null as number | null,
    restoreCount: 0,
  });

  useEffect(() => {
    currentCanvasState.current = canvasState;
  }, [canvasState]);

  const updateStatus = useCallback((restored = false) => {
    setStatus((previous) => ({
      canUndo: undoSteps.current.length > 0,
      canRedo: redoSteps.current.length > 0,
      lastStepId: undoSteps.current.at(-1)?.id ?? null,
      restoreCount: restored ? previous.restoreCount + 1 : previous.restoreCount,
    }));
  }, []);

  const newStep = useCallback(
    (mergeKey?: string): Step => ({
      id: nextStepId.current++,
      snapshot: takeSnapshot(currentCanvasState.current),
      mergeKey,
    }),
    []
  );

  const record = useCallback(
    (mergeKey?: string): number => {
      const lastStep = undoSteps.current.at(-1);

      // Joins only while nothing can be redone: after an undo, a change starts a new step.
      if (mergeKey && lastStep?.mergeKey === mergeKey && redoSteps.current.length === 0) {
        return lastStep.id;
      }
      const step = newStep(mergeKey);

      undoSteps.current = [...undoSteps.current, step].slice(-MAX_HISTORY_STEPS);
      redoSteps.current = [];
      updateStatus();

      return step.id;
    },
    [newStep, updateStatus]
  );

  /**
   * Moves the last step of one list to the other: the canvas goes back to that step's snapshot,
   * and the other list gets a snapshot of the canvas as it was.
   */
  const restore = useCallback(
    (from: { current: Step[] }, to: { current: Step[] }) => {
      const step = from.current.at(-1);

      if (!step) {
        return;
      }
      from.current = from.current.slice(0, -1);
      to.current = [...to.current, newStep()];

      const restored = restoreSnapshot(step.snapshot);

      currentCanvasState.current = restored;
      setCanvasState(restored);
      updateStatus(true);
    },
    [newStep, setCanvasState, updateStatus]
  );

  const undo = useCallback(() => restore(undoSteps, redoSteps), [restore]);
  const redo = useCallback(() => restore(redoSteps, undoSteps), [restore]);

  const clear = useCallback(() => {
    undoSteps.current = [];
    redoSteps.current = [];
    updateStatus();
  }, [updateStatus]);

  return useMemo(
    () => ({ ...status, record, undo, redo, clear }),
    [status, record, undo, redo, clear]
  );
};

/**
 * Whether the key press is undo: Ctrl+Z, or Cmd+Z on a Mac.
 */
const isUndoKey = (event: KeyboardEvent) =>
  (event.ctrlKey || event.metaKey) &&
  !event.altKey &&
  !event.shiftKey &&
  event.key.toLowerCase() === "z";

/**
 * Whether the key press is redo: Ctrl+Shift+Z or Ctrl+Y, or the same with Cmd on a Mac.
 */
const isRedoKey = (event: KeyboardEvent) =>
  (event.ctrlKey || event.metaKey) &&
  !event.altKey &&
  ((event.shiftKey && event.key.toLowerCase() === "z") ||
    (!event.shiftKey && event.key.toLowerCase() === "y"));

/**
 * Whether the key press belongs to the element it happened in: a text field undoes its own
 * typing, and an open menu or dialog keeps its keys.
 */
const isHandledByTarget = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target instanceof HTMLInputElement ||
    target instanceof HTMLTextAreaElement ||
    target instanceof HTMLSelectElement ||
    target.isContentEditable ||
    !!target.closest("[role='menu'], [role='dialog']"));

/**
 * Undoes and redoes the canvas changes with the keyboard anywhere on the page, except in a text
 * field, a menu or a dialog.
 *
 * @param history - The canvas history
 */
export const useHistoryShortcuts = ({ undo, redo }: Pick<CanvasHistory, "undo" | "redo">) => {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || isHandledByTarget(event.target)) {
        return;
      }
      if (isUndoKey(event)) {
        event.preventDefault();
        undo();
      } else if (isRedoKey(event)) {
        event.preventDefault();
        redo();
      }
    };

    document.addEventListener("keydown", onKeyDown);

    return () => document.removeEventListener("keydown", onKeyDown);
  }, [undo, redo]);
};
