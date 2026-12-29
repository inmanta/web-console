import React from "react";
import { act, fireEvent, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { ServiceModel, words } from "@inmanta/web-console-core";
import { renderWithProviders } from "@inmanta/web-console-test-utils/Utils/renderWithProviders";
import { ServiceEntityShape } from "../Data/ServiceEntityShape";
import { childService, parentService, standaloneService } from "../Test/serviceModels";
import { newServiceShapes, toCanvasState } from "../Test/shapes";
import { ComposerTestProvider, defineReactFlowTestObjects } from "../Test/testSetup";
import { Canvas } from "./Canvas";
import { RightSidebar } from "./RightSidebar";
import { ZoomControls } from "./ZoomControls";

defineReactFlowTestObjects();

const field = {
  modifier: "rw+",
  description: "",
  default_value_set: false,
  default_value: null,
} as const;

/** A service with a textarea and a unit field. */
const fieldsService: ServiceModel = {
  ...standaloneService,
  attributes: [
    { ...field, name: "name", type: "string" },
    {
      ...field,
      name: "notes",
      type: "string",
      validation_type: "pydantic.constr",
      validation_parameters: { max_length: 1000 },
    },
    {
      ...field,
      name: "bandwidth",
      type: "int",
      validation_type: "pydantic.conint",
      validation_parameters: {},
      attribute_annotations: { web_presentation: "unit", web_unit: "kbit/s" },
    },
  ],
};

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

  it("undoes a held arrow key at once", async () => {
    const [parent, settings] = newServiceShapes(parentService);

    setup([parent, settings], parent.id);
    await focusCard("entity-parent-service");

    const card = screen
      .getByTestId("entity-parent-service")
      .closest(".react-flow__node") as HTMLElement;
    const start = card.style.transform;

    await userEvent.keyboard("{ArrowRight>5/}");
    expect(card.style.transform).not.toBe(start);

    await userEvent.click(undoButton());
    expect(card.style.transform).toBe(start);
    expect(undoButton()).toHaveAttribute("aria-disabled", "true");
  });

  it("undoes a drag at once", async () => {
    const [parent, settings] = newServiceShapes(parentService);

    setup([parent, settings]);

    const card = (await screen.findByTestId("entity-parent-service")).closest(
      ".react-flow__node"
    ) as HTMLElement;
    const start = card.style.transform;
    const mouse = { view: window, button: 0, buttons: 1 };

    fireEvent.mouseDown(card, { ...mouse, clientX: 10, clientY: 10 });
    [20, 40, 60].forEach((clientX) =>
      fireEvent.mouseMove(window, { ...mouse, clientX, clientY: 10 })
    );
    fireEvent.mouseUp(window, { ...mouse, clientX: 60, clientY: 10 });
    expect(card.style.transform).not.toBe(start);

    await userEvent.click(undoButton());
    expect(card.style.transform).toBe(start);
    expect(undoButton()).toHaveAttribute("aria-disabled", "true");
  });

  it.each([
    ["TextareaInput-notes", "a note", ""],
    ["UnitInput-bandwidth", "5", null],
  ])("shows the undone value in %s once it was typed in", async (label, typed, undone) => {
    const [shape] = newServiceShapes(fieldsService);

    setup([shape], shape.id);

    const input = await screen.findByLabelText(label);

    await userEvent.type(input, typed);
    await userEvent.click(undoButton());

    expect(input).toHaveValue(undone);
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

  it("offers to undo an Arrange from its toast until another change follows", async () => {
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

    await userEvent.click(undoButton());

    expect(await screen.findByTestId("entity-child-service")).toBeVisible();
    expect(
      screen.queryByText(words("instanceComposer.arrange.done.title"))
    ).not.toBeInTheDocument();
  });
});
