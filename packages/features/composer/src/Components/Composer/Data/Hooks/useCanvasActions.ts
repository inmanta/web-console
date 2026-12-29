import { Dispatch, SetStateAction, useMemo } from "react";
import { ServiceModel } from "@inmanta/web-console-core";
import {
  addConnectionsBetweenShapes,
  canRemoveConnection,
  canUndoDelete,
  checkIfConnectionIsAllowed,
  findParentShapeForEmbedded,
  RelationsDictionary,
  removeConnectionsBetweenShapes,
  revealDirectChildren,
} from "../Helpers";
import { ServiceEntityShape } from "../ServiceEntityShape";
import { CanvasActions, CanvasHistory } from "../context";

interface UseCanvasActionsParams {
  canvasState: Map<string, ServiceEntityShape>;
  setCanvasState: Dispatch<SetStateAction<Map<string, ServiceEntityShape>>>;
  relationsDictionary: RelationsDictionary;
  serviceCatalog: ServiceModel[];

  /** Records the canvas before each change, so it can be undone. */
  record: CanvasHistory["record"];

  /** Runs a change in place and records it, if it changed the canvas. */
  track: CanvasHistory["track"];
}

/**
 * Hook for the changes to the shapes on the canvas.
 * The shapes are changed in place; a new canvasState map then re-renders the canvas and
 * recomputes the order items. Each change is recorded in the history first.
 */
export const useCanvasActions = ({
  canvasState,
  setCanvasState,
  relationsDictionary,
  serviceCatalog,
  record,
  track,
}: UseCanvasActionsParams): CanvasActions =>
  useMemo(() => {
    const refresh = () => setCanvasState((prev) => new Map(prev));

    /**
     * Makes the embedded entity cards show the attribute they fill. A link, or an undone delete,
     * can fill an attribute, which moves the next entity of its type to another attribute.
     */
    const syncEmbeddedEntityModels = () =>
      canvasState.forEach((shape) => shape.syncEmbeddedEntityModels(canvasState));

    const applyChange: CanvasActions["applyChange"] = (change) => {
      const stepId = track(change);

      if (stepId !== null) {
        refresh();
      }

      return stepId;
    };

    const addShapes: CanvasActions["addShapes"] = (shapes) => {
      record();
      setCanvasState((prev) => new Map([...prev, ...shapes]));
    };

    /**
     * A shape with the embedded entities below it, at any depth: they live in the instance's
     * attributes, so whatever happens to the instance happens to them. An embedded entity's
     * parent is found by its parentIds or by the parent's connections, which depend on the way
     * the link was dragged (findParentShapeForEmbedded).
     */
    const withEmbeddedEntities = (shape: ServiceEntityShape): ServiceEntityShape[] => {
      const collected = [shape];
      const ids = new Set([shape.id]);
      const embedded = Array.from(canvasState.values()).filter(
        (other) => other.entityType === "embedded" && other.id !== shape.id
      );
      let found = true;

      while (found) {
        found = false;
        embedded.forEach((entity) => {
          const parent = !ids.has(entity.id) && findParentShapeForEmbedded(entity, canvasState);

          if (parent && ids.has(parent.id)) {
            collected.push(entity);
            ids.add(entity.id);
            found = true;
          }
        });
      }

      return collected;
    };

    const removeShape: CanvasActions["removeShape"] = (shape) => {
      const removedShapes = withEmbeddedEntities(shape);
      const removedIds = new Set(removedShapes.map((removed) => removed.id));

      record();
      removedShapes.forEach((removed) => {
        revealDirectChildren(canvasState, removed);
      });

      // Removes the shapes from every shape's connections, as a loaded relation is recorded on one
      // side only. Keeps the relations an existing instance was loaded with (recordedRelationIds):
      // the instance taken off the canvas still exists, and the update would unlink it.
      canvasState.forEach((otherShape) => {
        if (removedIds.has(otherShape.id)) {
          return;
        }
        otherShape.connections.forEach((connectedIds, relationType) => {
          connectedIds
            .filter(
              (connectedId) =>
                removedIds.has(connectedId) && !otherShape.recordedRelationIds.has(connectedId)
            )
            .forEach((connectedId) => otherShape.removeConnection(connectedId, relationType));
        });
        removedIds.forEach((removedId) => otherShape.parentIds.delete(removedId));
      });

      setCanvasState((prev) => {
        const next = new Map(prev);

        removedIds.forEach((removedId) => next.delete(removedId));

        return next;
      });
    };

    const markShapeForDeletion: CanvasActions["markShapeForDeletion"] = (shape, marked) => {
      if (!marked && !canUndoDelete(shape, canvasState, relationsDictionary, serviceCatalog)) {
        return;
      }
      record();
      withEmbeddedEntities(shape).forEach((markedShape) => {
        markedShape.isMarkedForDeletion = marked;
      });
      syncEmbeddedEntityModels();
      refresh();
    };

    const connectShapes: CanvasActions["connectShapes"] = (source, target) => {
      if (!checkIfConnectionIsAllowed(source, target, relationsDictionary, canvasState)) {
        return;
      }
      record();
      addConnectionsBetweenShapes(source, target);
      syncEmbeddedEntityModels();
      refresh();
    };

    const disconnectShapes: CanvasActions["disconnectShapes"] = (source, target) => {
      if (!canRemoveConnection(source, target, canvasState, relationsDictionary, serviceCatalog)) {
        return;
      }
      record();
      removeConnectionsBetweenShapes(source, target);
      refresh();
    };

    return {
      addShapes,
      removeShape,
      markShapeForDeletion,
      connectShapes,
      disconnectShapes,
      applyChange,
    };
  }, [canvasState, setCanvasState, relationsDictionary, serviceCatalog, record, track]);
