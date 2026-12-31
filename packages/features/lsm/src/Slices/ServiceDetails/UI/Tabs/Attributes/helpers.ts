import { getDocumentationAttributeDescriptors, JsonPath, words } from "@inmanta/web-console-core";
import type {
  AttributeModel,
  EmbeddedEntity,
  EntityAnnotations,
  FormTabDefinition,
  ServiceModel,
  SuggestionValue,
} from "@inmanta/web-console-core";
import {
  isBaseUnit,
  isNumericAttributeType,
  resolveUnitField,
} from "@inmanta/web-console-core/Domain/Unit";
import {
  CreateModifierHandler,
  FieldCreator,
  resolveFormTabs,
} from "@inmanta/web-console-core/FormState";
import {
  collectSuggestionReferences,
  isStringOrNumber,
  normalizeSuggestions,
} from "@inmanta/web-console-core/FormState/Suggestions";
import type { FieldReference } from "@inmanta/web-console-core/FormState/Suggestions";
import { ATTRIBUTE_PATH_SEPARATOR } from "./types";
import type {
  ArityLimits,
  AttributeItem,
  AttributeListGroup,
  AttributeListItem,
  SuggestionPlaceholder,
} from "./types";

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
 * why it has no effect. A key the web console doesn't use gets null, and so does
 * `web_suggested_values`, which {@link getSuggestedValuesHelp} explains.
 */
export const getAnnotationHelp = (
  annotationKey: string,
  item: AttributeListItem,
  entityAnnotations: EntityAnnotations | undefined
): string | null => {
  if (annotationKey === "web_tab") {
    return getWebTabHelp(item, entityAnnotations);
  }

  if (item.kind !== "Attribute") {
    return null;
  }

  switch (annotationKey) {
    case "web_presentation":
      return getUnitHelp(annotationKey, item.model) ?? getDocumentationHelp(annotationKey, item);
    case "web_unit":
    case "web_unit_scales":
    case "web_unit_display":
      return getUnitHelp(annotationKey, item.model);
    case "web_title":
    case "web_icon":
    case "web_order":
    case "web_default_open":
    case "web_content_type":
      return getDocumentationHelp(annotationKey, item);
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

const getDocumentationHelp = (
  annotationKey:
    | "web_presentation"
    | "web_title"
    | "web_icon"
    | "web_order"
    | "web_default_open"
    | "web_content_type",
  item: AttributeItem
): string | null => {
  if (item.model.attribute_annotations?.web_presentation !== "documentation") {
    return null;
  }

  if (item.parentPath !== "") {
    return words("catalog.attributes.documentation.help.embeddedEntity");
  }

  if (getDocumentationAttributeDescriptors([item.model]).length === 0) {
    return words("catalog.attributes.documentation.help.missingWebTitle");
  }

  return words(`catalog.attributes.documentation.help.${annotationKey}`);
};

/**
 * Gets the values that the `web_suggested_values` of an attribute lists in the model. An attribute
 * whose suggestions come from a parameter or a query, or that has none, gets an empty list.
 */
export const getLiteralSuggestions = (attribute: AttributeModel): SuggestionValue[] => {
  const suggestion = attribute.attribute_annotations?.web_suggested_values;

  return suggestion?.type === "literal" ? (normalizeSuggestions(suggestion.values) ?? []) : [];
};

/**
 * Gets the literal suggestion the form shows for the default value (the first match), or undefined
 * when nothing matches or when its label equals its value.
 */
export const getLabeledDefaultValueSuggestion = (
  attribute: AttributeModel
): SuggestionValue | undefined => {
  const { default_value } = attribute;

  if (!isStringOrNumber(default_value)) {
    return undefined;
  }

  const suggestion = getLiteralSuggestions(attribute).find(
    ({ value }) => value === String(default_value)
  );

  return suggestion?.label === suggestion?.value ? undefined : suggestion;
};

/**
 * Whether the forms render the attribute as a Text or TextList field, the only fields that show
 * suggestions.
 */
const isSuggestionField = (attribute: AttributeModel): boolean => {
  const [field] = new FieldCreator(new CreateModifierHandler()).attributesToFields([attribute]);

  return field?.kind === "Text" || field?.kind === "TextList";
};

/**
 * Gets the explanation of the `web_suggested_values` of an attribute: where the suggestions of the
 * form come from, or why it has none.
 */
export const getSuggestedValuesHelp = (attribute: AttributeModel): string => {
  if (attribute.modifier === "r") {
    return words("catalog.attributes.annotations.help.notInForms");
  }

  if (!isSuggestionField(attribute)) {
    return words("catalog.attributes.suggestedValues.help.unsupportedField");
  }

  const suggestion = attribute.attribute_annotations?.web_suggested_values;

  if (suggestion === undefined || !hasValidSuggestion(attribute)) {
    return words("catalog.attributes.suggestedValues.help.invalid");
  }

  switch (suggestion.type) {
    case "literal":
      return words("catalog.attributes.suggestedValues.help.literal");
    case "parameters":
      return words("catalog.attributes.suggestedValues.help.parameters");
    case "graphql":
      return words("catalog.attributes.suggestedValues.help.graphql")(suggestion.query?.root ?? "");
  }
};

/**
 * Whether the `web_suggested_values` of an attribute has what its type needs: values, a parameter
 * name, or a query with a root and a value.
 */
const hasValidSuggestion = (attribute: AttributeModel): boolean => {
  const suggestion = attribute.attribute_annotations?.web_suggested_values;

  switch (suggestion?.type) {
    case "literal":
      return getLiteralSuggestions(attribute).length > 0;
    case "parameters":
      return typeof suggestion.parameter_name === "string" && suggestion.parameter_name !== "";
    case "graphql":
      return Boolean(suggestion.query?.root && suggestion.query.value);
    default:
      return false;
  }
};

/**
 * Gets the `${...}` placeholders in the `web_suggested_values` of an attribute, each with what it
 * stands for. `${form.*}` reads a top-level field, and `${self.*}` a field next to the attribute. An
 * attribute that shows no suggestions in the forms, or has an invalid one, gets an empty list.
 *
 * @example
 * getSuggestionPlaceholders(uplinkItem, service)
 * // [{ text: "${form.site}", help: "A top-level field fills this in:", sourceItem: { kind: "Attribute", path: "site", ... } }]
 */
export const getSuggestionPlaceholders = (
  item: AttributeItem,
  service: ServiceModel
): SuggestionPlaceholder[] => {
  if (!isSuggestionField(item.model) || !hasValidSuggestion(item.model)) {
    return [];
  }

  const items = createAttributeListItems(service);

  return collectSuggestionReferences(item.model.attribute_annotations?.web_suggested_values).map(
    (reference) => {
      const text = `\${${reference.raw}}`;

      switch (reference.kind) {
        case "Context":
          return {
            text,
            help: words(`catalog.attributes.suggestedValues.placeholder.${reference.namespace}`),
            sourceItem: null,
          };
        case "Unknown":
          return {
            text,
            help: words("catalog.attributes.suggestedValues.placeholder.unknown"),
            sourceItem: null,
          };
        case "Field":
          return { text, ...getFieldPlaceholder(reference, item, items) };
      }
    }
  );
};

const getFieldPlaceholder = (
  reference: FieldReference,
  item: AttributeItem,
  items: AttributeListItem[]
): Pick<SuggestionPlaceholder, "help" | "sourceItem"> => {
  if (!JsonPath.isSupportedPath(reference.path)) {
    return {
      help: words("catalog.attributes.suggestedValues.placeholder.unsupportedPath"),
      sourceItem: null,
    };
  }

  const sourceParentPath = reference.scope === "self" ? item.parentPath : "";
  const sourceName = JsonPath.rootMember(reference.path);
  const sourceItem = items.find(
    ({ parentPath, model }) =>
      parentPath === sourceParentPath && model.name === sourceName && model.modifier !== "r"
  );

  if (sourceItem === undefined) {
    return {
      help: words("catalog.attributes.suggestedValues.placeholder.unknownField"),
      sourceItem: null,
    };
  }

  if (sourceItem.kind === "EmbeddedEntity") {
    return {
      help: words("catalog.attributes.suggestedValues.placeholder.fieldInEmbeddedEntity"),
      sourceItem,
    };
  }

  return {
    help:
      sourceParentPath === ""
        ? words("catalog.attributes.suggestedValues.placeholder.field")
        : words("catalog.attributes.suggestedValues.placeholder.sameEntryField"),
    sourceItem,
  };
};
