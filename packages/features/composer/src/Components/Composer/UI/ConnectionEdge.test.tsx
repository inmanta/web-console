import React from "react";
import { act, render, screen, waitFor } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { words } from "@inmanta/web-console-core";
import { ServiceEntityShape } from "../Data/ServiceEntityShape";
import { ComposerTestProvider } from "../Test/ComposerTestProvider";
import { childService, optionalChildService, parentService } from "../Test/serviceModels";
import { newServiceShapes, toCanvasState } from "../Test/shapes";
import { defineReactFlowTestObjects } from "../Test/testSetup";
import { Canvas } from "./Canvas";

defineReactFlowTestObjects();

/** A new parent and a new child of the given service, linked. */
const linkedShapes = (child: typeof childService) => {
  const [parent, ...embedded] = newServiceShapes(parentService);
  const [childShape] = newServiceShapes(child, { x: 400, y: 0 });

  childShape.addConnection(parent.id, "parent-service");
  parent.addConnection(childShape.id, child.name);

  return { parent, child: childShape, shapes: [parent, ...embedded, childShape] };
};

const setup = (shapes: ServiceEntityShape[]) =>
  render(
    <ComposerTestProvider shapes={toCanvasState(...shapes)}>
      <Canvas />
    </ComposerTestProvider>
  );

const canvas = () => screen.getByRole("region", { name: words("instanceComposer.canvas") });

/** The relation line between the parent and a child, focused like tabbing to it, then selected. */
const selectLine = async (child: string) => {
  const line = await screen.findByRole("group", {
    name: words("instanceComposer.connection.label")("parent-service", child),
  });

  act(() => line.focus());
  await userEvent.keyboard("{Enter}");

  expect(line).toHaveClass("selected");

  return line;
};

const removeButton = () =>
  screen.queryByRole("button", {
    name: words("instanceComposer.connection.remove")("parent-service", "optional-child-service"),
  });

describe("ConnectionEdge", () => {
  it("removes an optional relation with the keyboard: select the line, then Delete", async () => {
    const { child, shapes } = linkedShapes(optionalChildService);

    setup(shapes);
    await selectLine("optional-child-service");

    expect(removeButton()).toBeVisible();

    await userEvent.keyboard("{Delete}");

    expect(child.connections.get("parent-service")).toBeUndefined();
    expect(removeButton()).not.toBeInTheDocument();
    // The line went away with the focus, so the focus goes back to the canvas
    expect(canvas()).toHaveFocus();
  });

  it("removes an optional relation with its button once the line is selected", async () => {
    const { child, shapes } = linkedShapes(optionalChildService);

    setup(shapes);
    await selectLine("optional-child-service");
    await userEvent.click(removeButton()!);

    expect(child.connections.get("parent-service")).toBeUndefined();
    expect(canvas()).toHaveFocus();
  });

  it("keeps a required relation, and says why Delete didn't remove it, every time", async () => {
    const { parent, child, shapes } = linkedShapes(childService);
    const message = words("instanceComposer.connection.cannotRemove")(
      "parent-service",
      "child-service"
    );

    setup(shapes);
    await selectLine("child-service");

    expect(screen.queryByRole("button", { name: /remove/i })).not.toBeInTheDocument();

    await userEvent.keyboard("{Delete}");

    expect(child.connections.get("parent-service")).toEqual([parent.id]);
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent(message));

    // Pressed again, the message is cleared and set again, so it is read out again
    const texts: string[] = [];
    const observer = new MutationObserver(() =>
      texts.push(screen.getByRole("status").textContent ?? "")
    );

    observer.observe(screen.getByRole("status"), { childList: true, subtree: true });
    await userEvent.keyboard("{Delete}");
    await waitFor(() => expect(texts).toEqual(["", message]));
    observer.disconnect();
  });

  it("tells screen readers what the cards and the lines do", async () => {
    const { shapes } = linkedShapes(optionalChildService);

    setup(shapes);

    const line = await screen.findByRole("group", {
      name: words("instanceComposer.connection.label")("parent-service", "optional-child-service"),
    });
    const card = screen
      .getByTestId("entity-optional-child-service")
      .closest(".react-flow__node") as HTMLElement;

    expect(line).toHaveAccessibleDescription(words("instanceComposer.canvas.lineDescription"));
    expect(card).toHaveAccessibleDescription(words("instanceComposer.canvas.cardDescription"));
  });
});
