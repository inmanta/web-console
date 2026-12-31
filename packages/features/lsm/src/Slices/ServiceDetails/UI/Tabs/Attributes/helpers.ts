import { words } from "@inmanta/web-console-core";
import type {
  AttributeModel,
  EmbeddedEntity,
  EntityAnnotations,
  FormTabDefinition,
  ServiceModel,
} from "@inmanta/web-console-core";
import {
  isBaseUnit,
  isNumericAttributeType,
  resolveUnitField,
} from "@inmanta/web-console-core/Domain/Unit";
import { resolveFormTabs } from "@inmanta/web-console-core/FormState";
import { ATTRIBUTE_PATH_SEPARATOR } from "./types";
import type { ArityLimits, AttributeListGroup, AttributeListItem } from "./types";

/**
 * Creates the items of the attribute list for an entity and, right after each embedded entity, the
 * items inside it. The items of one level are A to Z by name, with attributes, embedded entities
 * and inter-service relations mixed.
 *
 * @example
 * createAttributeListItems(service)
 * // [{ kind: "EmbeddedEntity", path: "circuits", parentPath: "", model: {...} },
 * //  { kind: "Attribute", path: "circuits.circuit_id", parentPath: "circuits", model: {...}, isKeyAttribute: true }, ...]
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
      isKeyAttribute: entity.key_attributes?.includes(model.name) ?? false,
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
 * Creates the groups that the top-level items of a service show in: one per form tab that has
 * items, in the order of the forms. An item without a known `web_tab` goes in the group of the
 * default tab. A service without valid `web_tabs` gets one group without a form tab.
 */
export const createAttributeListGroups = (
  topLevelItems: AttributeListItem[],
  entityAnnotations: EntityAnnotations | undefined
): AttributeListGroup[] => {
  const formTabs = resolveFormTabs(entityAnnotations, []);

  if (formTabs.kind !== "tabs") {
    return [{ formTab: null, items: topLevelItems }];
  }

  const formTabKeys = new Set<unknown>(formTabs.groups.map(({ tab }) => tab.key));
  const getFormTabKey = (item: AttributeListItem) => {
    const webTab = item.model.attribute_annotations?.web_tab;

    return formTabKeys.has(webTab) ? webTab : formTabs.defaultKey;
  };

  return formTabs.groups
    .map(({ tab }) => ({
      formTab: tab,
      items: topLevelItems.filter((item) => getFormTabKey(item) === tab.key),
    }))
    .filter((group) => group.items.length > 0);
};

/**
 * Filters items on their own name, ignoring upper and lower case and spaces around the filter text.
 * The path of an item doesn't count, so an embedded entity doesn't bring along the items inside it.
 */
export const filterAttributeListItems = (
  items: AttributeListItem[],
  filterText: string
): AttributeListItem[] => {
  const normalizedFilterText = filterText.trim().toLowerCase();

  return items.filter((item) => item.model.name.toLowerCase().includes(normalizedFilterText));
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

/**
 * Gets the form tab that a list item's `web_tab` annotation puts it on. Only the top-level items of a
 * service with valid `web_tabs` go on a tab; any other item gets undefined.
 */
export const getFormTab = (
  item: AttributeListItem,
  entityAnnotations: EntityAnnotations | undefined
): FormTabDefinition | undefined => {
  const formTabs = resolveFormTabs(entityAnnotations, []);

  if (item.parentPath !== "" || formTabs.kind !== "tabs") {
    return undefined;
  }

  return formTabs.groups.find(({ tab }) => tab.key === item.model.attribute_annotations?.web_tab)
    ?.tab;
};

/**
 * Gets the explanation of an annotation key on a list item: what the web console does with it, or
 * why it has no effect. A key the web console doesn't use gets null.
 */
export const getAnnotationHelp = (
  annotationKey: string,
  item: AttributeListItem,
  entityAnnotations: EntityAnnotations | undefined
): string | null => {
  switch (annotationKey) {
    case "web_tab":
      return getWebTabHelp(item, entityAnnotations);
    case "web_presentation":
    case "web_unit":
    case "web_unit_scales":
    case "web_unit_display":
      return item.kind === "Attribute" ? getUnitHelp(annotationKey, item.model) : null;
    default:
      return null;
  }
};

const getWebTabHelp = (
  item: AttributeListItem,
  entityAnnotations: EntityAnnotations | undefined
): string => {
  if (item.parentPath !== "") {
    return words("catalog.attributes.web_tab.help.embeddedEntity");
  }

  if (item.model.modifier === "r") {
    return words("catalog.attributes.annotations.help.notInForms");
  }

  const isEmbeddedEntity = item.kind === "EmbeddedEntity";

  switch (resolveFormTabs(entityAnnotations, []).kind) {
    case "untabbed":
      return words("catalog.attributes.web_tab.help.noWebTabs");
    case "error":
      return words("catalog.attributes.web_tab.help.invalidWebTabs");
    case "tabs":
      return getFormTab(item, entityAnnotations) === undefined
        ? words("catalog.attributes.web_tab.help.unknownKey")
        : words("catalog.attributes.web_tab.help.tab")({
            isEmbeddedEntity,
            isInEditForm: isEmbeddedEntity || item.model.modifier === "rw+",
          });
  }
};

const getUnitHelp = (
  annotationKey: "web_presentation" | "web_unit" | "web_unit_scales" | "web_unit_display",
  attribute: AttributeModel
): string | null => {
  const resolvedUnit = resolveUnitField(attribute);

  if (resolvedUnit === null) {
    return null;
  }

  if (!resolvedUnit.ok) {
    return getUnresolvedUnitHelp(attribute);
  }

  const { kind, apiUnit, scales, displayUnit } = resolvedUnit.config;
  const isInForms = attribute.modifier !== "r";

  switch (annotationKey) {
    case "web_presentation":
      return isInForms
        ? words("catalog.attributes.unit.help.web_presentation")
        : words("catalog.attributes.unit.help.web_presentation.notInForms");
    case "web_unit":
      return isInForms
        ? words("catalog.attributes.unit.help.web_unit")
        : words("catalog.attributes.unit.help.web_unit.notInForms");
    case "web_unit_scales":
      if (kind === "duration") {
        return words("catalog.attributes.unit.help.web_unit_scales.duration");
      }

      if (!isBaseUnit(kind, apiUnit)) {
        return words("catalog.attributes.unit.help.web_unit_scales.notBaseUnit")(apiUnit);
      }

      return scales === attribute.attribute_annotations?.web_unit_scales
        ? words("catalog.attributes.unit.help.web_unit_scales")
        : words("catalog.attributes.unit.help.web_unit_scales.unknown");
    case "web_unit_display":
      if (!isInForms) {
        return words("catalog.attributes.annotations.help.notInForms");
      }

      return displayUnit === attribute.attribute_annotations?.web_unit_display
        ? words("catalog.attributes.unit.help.web_unit_display")(displayUnit)
        : words("catalog.attributes.unit.help.web_unit_display.notOffered")(apiUnit);
  }
};

const getUnresolvedUnitHelp = (attribute: AttributeModel): string => {
  if (!isNumericAttributeType(attribute.type)) {
    return words("catalog.attributes.unit.help.notNumeric");
  }

  return attribute.attribute_annotations?.web_unit
    ? words("catalog.attributes.unit.help.unknownWebUnit")
    : words("catalog.attributes.unit.help.missingWebUnit");
};
