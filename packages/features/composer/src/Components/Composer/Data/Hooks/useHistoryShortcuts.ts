import { useEffect } from "react";
import { CanvasHistory } from "../context";

/** The input types that edit text, so the browser undoes their typing itself. */
const TEXT_INPUT_TYPES = new Set(["text", "search", "url", "tel", "email", "password", "number"]);

/**
 * Whether the key press is undo: Ctrl+Z, or Cmd+Z on a Mac.
 */
const isUndoKey = (event: KeyboardEvent) =>
  (event.ctrlKey || event.metaKey) &&
  !event.altKey &&
  !event.shiftKey &&
  event.key.toLowerCase() === "z";

/**
 * Whether the key press is redo: Ctrl+Shift+Z or Ctrl+Y, or Cmd+Shift+Z on a Mac. Cmd+Y is left to
 * the browser: Safari opens its history with it.
 */
const isRedoKey = (event: KeyboardEvent) =>
  !event.altKey &&
  (((event.ctrlKey || event.metaKey) && event.shiftKey && event.key.toLowerCase() === "z") ||
    (event.ctrlKey && !event.shiftKey && event.key.toLowerCase() === "y"));

/**
 * Whether the key press belongs to the element it happened in: a text field undoes its own
 * typing, and an open menu or dialog keeps its keys.
 */
const isHandledByTarget = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  ((target instanceof HTMLInputElement && TEXT_INPUT_TYPES.has(target.type)) ||
    target instanceof HTMLTextAreaElement ||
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
