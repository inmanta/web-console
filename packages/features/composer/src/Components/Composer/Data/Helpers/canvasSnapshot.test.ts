import { parentService } from "../../Test/serviceModels";
import { newServiceShapes, toCanvasState } from "../../Test/shapes";
import { defineCanvasTestObjects } from "../../Test/testSetup";
import { isSameSnapshot, restoreSnapshot, takeSnapshot } from "./canvasSnapshot";
import { collapseLayers } from "./layerUtils";

describe("canvasSnapshot", () => {
  beforeAll(() => {
    defineCanvasTestObjects();
  });

  it("puts the canvas back into the same shape objects, as it was", () => {
    const [parent, settings] = newServiceShapes(parentService);
    const snapshot = takeSnapshot(toCanvasState(parent, settings));
    const connections = new Map(parent.connections);

    parent.setPosition(300, 200);
    parent.updateAttributes({ ...parent.instanceAttributes, name: "changed" });
    parent.removeConnection(settings.id, "settings");
    parent.isMarkedForDeletion = true;
    collapseLayers(toCanvasState(parent, settings), parent);

    const restored = restoreSnapshot(snapshot);

    expect(Array.from(restored.values())).toEqual([parent, settings]);
    expect(restored.get(parent.id)).toBe(parent);
    expect(parent.getPosition()).toEqual({ x: 0, y: 0 });
    expect(parent.instanceAttributes.name).toBeFalsy();
    expect(parent.connections).toEqual(connections);
    expect(parent.isMarkedForDeletion).toBe(false);
    expect(parent.isLayersCollapsed).toBe(false);
    expect(settings.isHidden).toBe(false);
  });

  it("tells whether the canvas changed since a snapshot", () => {
    const [parent, settings] = newServiceShapes(parentService);
    const canvasState = toCanvasState(parent, settings);
    const snapshot = takeSnapshot(canvasState);

    expect(isSameSnapshot(snapshot, takeSnapshot(canvasState))).toBe(true);

    parent.updateAttributes({ ...parent.instanceAttributes, name: "changed" });
    expect(isSameSnapshot(snapshot, takeSnapshot(canvasState))).toBe(false);
  });
});
