import { useState } from "react";
import { act, fireEvent, renderHook } from "@testing-library/react";
import { parentService } from "../../Test/serviceModels";
import { newServiceShapes, toCanvasState } from "../../Test/shapes";
import { defineCanvasTestObjects } from "../../Test/testSetup";
import { ServiceEntityShape } from "../ServiceEntityShape";
import { MAX_HISTORY_STEPS, useCanvasHistory, useHistoryShortcuts } from "./useCanvasHistory";

const renderHistory = (shapes: ServiceEntityShape[]) =>
  renderHook(() => {
    const [canvasState, setCanvasState] = useState(toCanvasState(...shapes));
    const history = useCanvasHistory({ canvasState, setCanvasState });

    useHistoryShortcuts(history);

    return { canvasState, history };
  });

describe("useCanvasHistory", () => {
  beforeAll(() => {
    defineCanvasTestObjects();
  });

  it("undoes and redoes the changes recorded before them", () => {
    const [parent] = newServiceShapes(parentService);
    const { result } = renderHistory([parent]);

    act(() => {
      result.current.history.record();
      parent.setPosition(100, 0);
    });
    act(() => {
      result.current.history.record();
      parent.setPosition(200, 0);
    });

    act(() => result.current.history.undo());
    expect(parent.getPosition()).toEqual({ x: 100, y: 0 });

    act(() => result.current.history.undo());
    expect(parent.getPosition()).toEqual({ x: 0, y: 0 });
    expect(result.current.history.canUndo).toBe(false);

    act(() => result.current.history.redo());
    act(() => result.current.history.redo());
    expect(parent.getPosition()).toEqual({ x: 200, y: 0 });
    expect(result.current.history.canRedo).toBe(false);
    expect(result.current.history.restoreCount).toBe(4);
  });

  it("joins changes with the same key into one step", () => {
    const [parent] = newServiceShapes(parentService);
    const { result } = renderHistory([parent]);

    ["a", "ab", "abc"].forEach((name) =>
      act(() => {
        result.current.history.record("name");
        parent.updateAttributes({ ...parent.instanceAttributes, name });
      })
    );

    act(() => result.current.history.undo());

    expect(parent.instanceAttributes.name).toBeFalsy();
    expect(result.current.history.canUndo).toBe(false);
  });

  it("starts a new step for a change with the same key after an undo", () => {
    const [parent] = newServiceShapes(parentService);
    const { result } = renderHistory([parent]);

    act(() => {
      result.current.history.record("name");
      parent.updateAttributes({ ...parent.instanceAttributes, name: "a" });
    });
    act(() => {
      result.current.history.record();
      parent.setPosition(100, 0);
    });
    act(() => result.current.history.undo());
    act(() => {
      result.current.history.record("name");
      parent.updateAttributes({ ...parent.instanceAttributes, name: "ab" });
    });

    expect(result.current.history.canRedo).toBe(false);

    act(() => result.current.history.undo());

    expect(parent.instanceAttributes.name).toBe("a");
  });

  it("forgets what can be redone after a new change", () => {
    const [parent] = newServiceShapes(parentService);
    const { result } = renderHistory([parent]);

    act(() => {
      result.current.history.record();
      parent.setPosition(100, 0);
    });
    act(() => result.current.history.undo());
    expect(result.current.history.canRedo).toBe(true);

    act(() => {
      result.current.history.record();
      parent.setPosition(0, 100);
    });

    expect(result.current.history.canRedo).toBe(false);
  });

  it(`keeps the last ${MAX_HISTORY_STEPS} steps`, () => {
    const [parent] = newServiceShapes(parentService);
    const { result } = renderHistory([parent]);

    act(() => {
      for (let step = 1; step <= MAX_HISTORY_STEPS + 1; step++) {
        result.current.history.record();
        parent.setPosition(step, 0);
      }
    });
    act(() => {
      for (let step = 0; step < MAX_HISTORY_STEPS + 1; step++) {
        result.current.history.undo();
      }
    });

    expect(parent.getPosition()).toEqual({ x: 1, y: 0 });
  });

  it("forgets every step on clear", () => {
    const [parent] = newServiceShapes(parentService);
    const { result } = renderHistory([parent]);

    act(() => {
      result.current.history.record();
      parent.setPosition(100, 0);
    });
    act(() => result.current.history.clear());

    expect(result.current.history.canUndo).toBe(false);
    expect(result.current.history.lastStepId).toBeNull();
  });

  it("undoes with Ctrl+Z and Cmd+Z, and redoes with Ctrl+Shift+Z and Ctrl+Y", () => {
    const [parent] = newServiceShapes(parentService);
    const { result } = renderHistory([parent]);

    act(() => {
      result.current.history.record();
      parent.setPosition(100, 0);
    });
    act(() => {
      result.current.history.record();
      parent.setPosition(200, 0);
    });

    fireEvent.keyDown(document.body, { key: "z", ctrlKey: true });
    expect(parent.getPosition()).toEqual({ x: 100, y: 0 });

    fireEvent.keyDown(document.body, { key: "z", metaKey: true });
    expect(parent.getPosition()).toEqual({ x: 0, y: 0 });

    fireEvent.keyDown(document.body, { key: "Z", ctrlKey: true, shiftKey: true });
    expect(parent.getPosition()).toEqual({ x: 100, y: 0 });

    fireEvent.keyDown(document.body, { key: "y", ctrlKey: true });
    expect(parent.getPosition()).toEqual({ x: 200, y: 0 });
  });

  it("leaves Ctrl+Z to a text field", () => {
    const [parent] = newServiceShapes(parentService);
    const { result } = renderHistory([parent]);
    const input = document.createElement("input");

    document.body.appendChild(input);
    act(() => {
      result.current.history.record();
      parent.setPosition(100, 0);
    });

    fireEvent.keyDown(input, { key: "z", ctrlKey: true });

    expect(parent.getPosition()).toEqual({ x: 100, y: 0 });
    input.remove();
  });
});
