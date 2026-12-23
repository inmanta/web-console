import { Dispatch, SetStateAction, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CanvasSnapshot, isSameSnapshot, restoreSnapshot, takeSnapshot } from "../Helpers";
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
  const [status, setStatus] = useState<
    Pick<CanvasHistory, "canUndo" | "canRedo" | "lastStepId" | "restoreCount">
  >({
    canUndo: false,
    canRedo: false,
    lastStepId: null,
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

  const addStep = useCallback(
    (step: Step): number => {
      undoSteps.current = [...undoSteps.current, step].slice(-MAX_HISTORY_STEPS);
      redoSteps.current = [];
      updateStatus();

      return step.id;
    },
    [updateStatus]
  );

  const record = useCallback(
    (mergeKey?: string): number => {
      const lastStep = undoSteps.current.at(-1);

      // Joins only while nothing can be redone: after an undo, a change starts a new step.
      if (mergeKey && lastStep?.mergeKey === mergeKey && redoSteps.current.length === 0) {
        return lastStep.id;
      }

      return addStep(newStep(mergeKey));
    },
    [addStep, newStep]
  );

  const track = useCallback(
    (change: () => void): number | null => {
      const step = newStep();

      change();

      return isSameSnapshot(step.snapshot, takeSnapshot(currentCanvasState.current))
        ? null
        : addStep(step);
    },
    [addStep, newStep]
  );

  /**
   * Takes the last step off one list and puts the canvas back to its snapshot. The other list gets
   * a new step with a snapshot of the canvas from before the restore.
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
    () => ({ ...status, record, track, undo, redo, clear }),
    [status, record, track, undo, redo, clear]
  );
};
