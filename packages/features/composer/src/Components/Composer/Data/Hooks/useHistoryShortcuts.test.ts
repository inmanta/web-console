import { fireEvent, renderHook } from "@testing-library/react";
import { useHistoryShortcuts } from "./useHistoryShortcuts";

const setup = () => {
  const history = { undo: vi.fn(), redo: vi.fn() };

  renderHook(() => useHistoryShortcuts(history));

  return history;
};

/** Puts an element in the page, so key presses can happen in it. */
const addElement = (html: string) => {
  const container = document.createElement("div");

  container.innerHTML = html;
  document.body.appendChild(container);

  return container.firstElementChild as HTMLElement;
};

describe("useHistoryShortcuts", () => {
  afterEach(() => {
    document.body.innerHTML = "";
  });

  it("undoes with Ctrl+Z and Cmd+Z", () => {
    const { undo, redo } = setup();

    fireEvent.keyDown(document.body, { key: "z", ctrlKey: true });
    fireEvent.keyDown(document.body, { key: "z", metaKey: true });

    expect(undo).toHaveBeenCalledTimes(2);
    expect(redo).not.toHaveBeenCalled();
  });

  it("redoes with Ctrl+Shift+Z, Cmd+Shift+Z and Ctrl+Y, and leaves Cmd+Y to the browser", () => {
    const { undo, redo } = setup();

    fireEvent.keyDown(document.body, { key: "Z", ctrlKey: true, shiftKey: true });
    fireEvent.keyDown(document.body, { key: "Z", metaKey: true, shiftKey: true });
    fireEvent.keyDown(document.body, { key: "y", ctrlKey: true });
    fireEvent.keyDown(document.body, { key: "y", metaKey: true });

    expect(redo).toHaveBeenCalledTimes(3);
    expect(undo).not.toHaveBeenCalled();
  });

  it.each([
    ["a text field", "<input type='text' />"],
    ["a text area", "<textarea></textarea>"],
    ["a menu", "<div role='menu'><button>Item</button></div>"],
  ])("leaves Ctrl+Z to %s", (_name, html) => {
    const { undo } = setup();
    const element = addElement(html);

    fireEvent.keyDown(element.querySelector("button") ?? element, { key: "z", ctrlKey: true });

    expect(undo).not.toHaveBeenCalled();
  });

  it("undoes the canvas from a checkbox, like a switch in the form", () => {
    const { undo } = setup();

    fireEvent.keyDown(addElement("<input type='checkbox' />"), { key: "z", ctrlKey: true });

    expect(undo).toHaveBeenCalled();
  });
});
