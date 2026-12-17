import type { ServiceEntityShape } from "../ServiceEntityShape";

/**
 * The subset of a shape this walk needs: its id, its type, and the ids of the
 * shapes it hangs off.
 */
export type PartialEntityShape = Pick<ServiceEntityShape, "id" | "entityType" | "parentIds">;

/**
 * Walks up an embedded shape's parent chain to its top root instance - the
 * first non-embedded ancestor (core or relation).
 *
 * Climbs one step at a time, guarding against cycles: a load sets `parentIds` to the root
 * instance, but links drawn on the canvas add the immediate parent, and can add several.
 *
 * @param shape - The starting shape (a non-embedded shape is returned as-is).
 * @param shapes - The canvas shapes, keyed by id.
 * @returns The top root instance shape, or undefined if none can be resolved.
 */
export const findTopRootInstance = <T extends PartialEntityShape>(
  shape: T,
  shapes: Map<string, T>
): T | undefined => {
  const visited = new Set<string>();
  let current: T | undefined = shape;

  while (current && current.entityType === "embedded") {
    visited.add(String(current.id));
    current = [...current.parentIds]
      .map((id) => shapes.get(id))
      .find((parent) => parent !== undefined && !visited.has(String(parent.id)));
  }

  return current;
};
