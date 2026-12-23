import React from "react";
import { act, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { words } from "@inmanta/web-console-core";
import { renderWithProviders } from "@inmanta/web-console-test-utils/Utils/renderWithProviders";
import { ServiceEntityShape } from "../Data/ServiceEntityShape";
import { childService, parentService } from "../Test/serviceModels";
import { newServiceShapes, toCanvasState } from "../Test/shapes";
import { ComposerTestProvider, defineReactFlowTestObjects } from "../Test/testSetup";
import { Canvas } from "./Canvas";
import { RightSidebar } from "./RightSidebar";
import { ZoomControls } from "./ZoomControls";

defineReactFlowTestObjects();

const setup = (shapes: ServiceEntityShape[], activeShapeId?: string) =>
  renderWithProviders(
    <ComposerTestProvider shapes={toCanvasState(...shapes)} activeShapeId={activeShapeId}>
      <Canvas />
      <RightSidebar />
      <ZoomControls />
    </ComposerTestProvider>
  );

/** Focuses a card, like tabbing to it, so the canvas gets its keys */
const focusCard = async (testId: string) => {
  const node = (await screen.findByTestId(testId)).closest(".react-flow__node") as HTMLElement;

  act(() => node.focus());
};

const undoButton = () =>
  screen.getByRole("button", { name: words("instanceComposer.history.undo") });
const redoButton = () =>
  screen.getByRole("button", { name: words("instanceComposer.history.redo") });

describe("Undo and redo on the canvas", () => {
  it("brings back a card removed with Delete, and removes it again on redo", async () => {
    const [parent, settings] = newServiceShapes(parentService);
    const [child] = newServiceShapes(childService, { x: 400, y: 0 });

    setup([parent, settings, child], child.id);
    expect(undoButton()).toHaveAttribute("aria-disabled", "true");

    await focusCard("entity-child-service");
    await userEvent.keyboard("{Delete}");
    expect(screen.queryByTestId("entity-child-service")).not.toBeInTheDocument();

    await userEvent.keyboard("{Control>}z{/Control}");
    expect(await screen.findByTestId("entity-child-service")).toBeVisible();

    await userEvent.click(redoButton());
    expect(screen.queryByTestId("entity-child-service")).not.toBeInTheDocument();

    await userEvent.click(undoButton());
    expect(await screen.findByTestId("entity-child-service")).toBeVisible();
    expect(redoButton()).not.toHaveAttribute("aria-disabled", "true");
  });

  it("undoes a move with the arrow keys one press at a time", async () => {
    const [parent, settings] = newServiceShapes(parentService);

    setup([parent, settings], parent.id);
    await focusCard("entity-parent-service");

    const card = screen
      .getByTestId("entity-parent-service")
      .closest(".react-flow__node") as HTMLElement;
    const start = card.style.transform;

    await userEvent.keyboard("{ArrowRight}");
    const moved = card.style.transform;

    await userEvent.keyboard("{ArrowRight}");
    expect(card.style.transform).not.toBe(moved);

    await userEvent.click(undoButton());
    expect(card.style.transform).toBe(moved);

    await userEvent.click(undoButton());
    expect(card.style.transform).toBe(start);
  });

  it("undoes the typing in a field at once, and shows it in the form", async () => {
    const [parent, settings] = newServiceShapes(parentService);

    setup([parent, settings], parent.id);

    const region = (await screen.findAllByRole("textbox")).find(
      (input) => input.getAttribute("aria-label") === "TextInput-region"
    ) as HTMLElement;

    await userEvent.type(region, "eu");
    expect(parent.instanceAttributes.region).toBe("eu");

    await userEvent.click(undoButton());

    expect(parent.instanceAttributes.region).toBeFalsy();
    expect(
      (await screen.findAllByRole("textbox")).find(
        (input) => input.getAttribute("aria-label") === "TextInput-region"
      )
    ).toHaveValue("");
  });

  it("offers to undo an Arrange from its toast only while it is the last change", async () => {
    const [parent, settings] = newServiceShapes(parentService);
    const [child] = newServiceShapes(childService, { x: 400, y: 0 });

    settings.setPosition(0, 0);
    setup([parent, settings, child], child.id);
    await screen.findByTestId("entity-settings");

    await userEvent.click(screen.getByRole("button", { name: words("instanceComposer.arrange") }));
    await userEvent.click(
      screen.getByRole("menuitem", { name: new RegExp(words("instanceComposer.arrange.all")) })
    );
    expect(await screen.findByText(words("instanceComposer.arrange.done.title"))).toBeVisible();

    await focusCard("entity-child-service");
    await userEvent.keyboard("{Delete}");

    expect(
      screen.queryByText(words("instanceComposer.arrange.done.title"))
    ).not.toBeInTheDocument();
  });
});
