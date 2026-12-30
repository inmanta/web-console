import { words } from "@inmanta/web-console-core";
import type { EmbeddedEntity, ServiceModel } from "@inmanta/web-console-core";
import { ATTRIBUTE_PATH_SEPARATOR } from "./types";
import type { ArityLimits, AttributeListItem } from "./types";

/**
 * Creates the items of the attribute list for an entity and, right after each embedded entity, the
 * items inside it. The items of one level are A to Z by name, with attributes, embedded entities
 * and inter-service relations mixed.
 *
 * @example
 * createAttributeListItems(service)
 * // [{ kind: "EmbeddedEntity", path: "circuits", parentPath: "", model: {...} },
 * //  { kind: "Attribute", path: "circuits.circuit_id", parentPath: "circuits", model: {...} }, ...]
 */
export const createAttributeListItems = (
  entity: ServiceModel | EmbeddedEntity,
  parentPath = ""
): AttributeListItem[] => {
  const getPath = (name: string) =>
    parentPath === "" ? name : `${parentPath}${ATTRIBUTE_PATH_SEPARATOR}${name}`;

  const levelItems: AttributeListItem[] = [
    ...entity.attributes.map((model): AttributeListItem => ({
      kind: "Attribute",
      path: getPath(model.name),
      parentPath,
      model,
    })),
    ...entity.embedded_entities.map((model): AttributeListItem => ({
      kind: "EmbeddedEntity",
      path: getPath(model.name),
      parentPath,
      model,
    })),
    ...(entity.inter_service_relations ?? []).map((model): AttributeListItem => ({
      kind: "InterServiceRelation",
      path: getPath(model.name),
      parentPath,
      model,
    })),
  ].sort((itemA, itemB) => itemA.model.name.localeCompare(itemB.model.name));

  return levelItems.flatMap((item) =>
    item.kind === "EmbeddedEntity"
      ? [item, ...createAttributeListItems(item.model, item.path)]
      : [item]
  );
};

/**
 * Gets the path of every step from the service down to a path, outermost first, the path itself
 * included.
 *
 * @example
 * getPathSteps("circuits.csp_endpoint.ip") // ["circuits", "circuits.csp_endpoint", "circuits.csp_endpoint.ip"]
 */
export const getPathSteps = (path: string): string[] => {
  const names = path.split(ATTRIBUTE_PATH_SEPARATOR);

  return names.map((_name, position) =>
    names.slice(0, position + 1).join(ATTRIBUTE_PATH_SEPARATOR)
  );
};

/**
 * Gets the type of an item as the API sends it: the attribute's type, the embedded entity's type
 * or the entity type of the related service. An embedded entity without a type gets "".
 */
export const getAttributeListItemType = (item: AttributeListItem): string => {
  switch (item.kind) {
    case "Attribute":
      return item.model.type;
    case "EmbeddedEntity":
      return item.model.type ?? "";
    case "InterServiceRelation":
      return item.model.entity_type;
  }
};

/**
 * Formats how many entries an embedded entity or inter-service relation can have, in the model's
 * notation. A missing `upper_limit` leaves the end open, e.g. `[0:]`.
 *
 * @example
 * formatArity({ lower_limit: 0, upper_limit: 1 }) // "[0:1]"
 */
export const formatArity = ({ lower_limit, upper_limit }: ArityLimits): string =>
  lower_limit === upper_limit ? `[${lower_limit}]` : `[${lower_limit}:${upper_limit ?? ""}]`;

/**
 * Formats how many entries an embedded entity or inter-service relation can have, in words.
 *
 * @example
 * formatArityInWords({ lower_limit: 0, upper_limit: null }) // "0 or more"
 */
export const formatArityInWords = ({ lower_limit, upper_limit }: ArityLimits): string => {
  if (upper_limit === null || upper_limit === undefined) {
    return words("catalog.attributes.arity.orMore")(lower_limit);
  }

  if (lower_limit === upper_limit) {
    return words("catalog.attributes.arity.exactly")(lower_limit);
  }

  if (lower_limit === 0 && upper_limit === 1) {
    return words("catalog.attributes.arity.optional");
  }

  return words("catalog.attributes.arity.between")(lower_limit, upper_limit);
};
