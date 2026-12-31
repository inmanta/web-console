import { words } from "@inmanta/web-console-core";
import type { AttributeAnnotations } from "@inmanta/web-console-core";
import { Service } from "@inmanta/web-console-test-utils";
import {
  createAttributeListGroups,
  createAttributeListItems,
  filterAttributeListItems,
  formatArity,
  formatArityInWords,
  getAnnotationHelp,
  getFormTab,
  getPathSteps,
  getSuggestedValuesHelp,
  getSuggestionPlaceholders,
} from "./helpers";
import type { AttributeItem, AttributeListItem } from "./types";

const service = Service.nestedEditable;
const [embeddedEntity] = service.embedded_entities;
const [nestedEmbeddedEntity] = embeddedEntity.embedded_entities;
const [nestedAttribute] = nestedEmbeddedEntity.attributes;
const nestedEntityPath = `${embeddedEntity.name}.${nestedEmbeddedEntity.name}`;
const nestedAttributePath = `${nestedEntityPath}.${nestedAttribute.name}`;

describe("createAttributeListItems", () => {
  it("lists the attributes, embedded entities and inter-service relations of the service A to Z", () => {
    const topLevelItems = createAttributeListItems(service).filter(
      (item) => item.parentPath === ""
    );
    const expectedNames = [
      ...service.attributes,
      ...service.embedded_entities,
      ...service.inter_service_relations,
    ]
      .map(({ name }) => name)
      .sort((nameA, nameB) => nameA.localeCompare(nameB));

    expect(topLevelItems.map((item) => item.model.name)).toEqual(expectedNames);
  });

  it("gives the items of nested embedded entities their dotted path", () => {
    expect(createAttributeListItems(service)).toContainEqual({
      kind: "Attribute",
      path: nestedAttributePath,
      parentPath: nestedEntityPath,
      model: nestedAttribute,
      isKeyAttribute: false,
    });
  });

  it("marks only the attributes in the key_attributes of their own entity", () => {
    const [keyAttribute] = embeddedEntity.attributes;
    const items = createAttributeListItems({
      ...service,
      embedded_entities: [{ ...embeddedEntity, key_attributes: [keyAttribute.name] }],
    });

    expect(
      items
        .filter((item) => item.kind === "Attribute" && item.isKeyAttribute)
        .map(({ path }) => path)
    ).toEqual([`${embeddedEntity.name}.${keyAttribute.name}`]);
  });
});

const createAnnotatedAttributeItem = (
  annotations: AttributeAnnotations,
  { name = nestedAttribute.name, type = "int", modifier = "rw+", parentPath = "" } = {}
): AttributeItem => ({
  kind: "Attribute",
  path: parentPath === "" ? name : `${parentPath}.${name}`,
  parentPath,
  isKeyAttribute: false,
  model: {
    ...nestedAttribute,
    name,
    type,
    modifier,
    validation_type: null,
    validation_parameters: null,
    attribute_annotations: annotations,
  },
});

describe("createAttributeListGroups", () => {
  const { entityAnnotations, extras, general, network } = Service.FormTabs;
  const extrasItem = createAnnotatedAttributeItem({ web_tab: extras.key }, { name: "a" });
  const itemWithoutTab = createAnnotatedAttributeItem({}, { name: "b" });
  const generalItem = createAnnotatedAttributeItem({ web_tab: general.key }, { name: "c" });
  const unknownTabItem = createAnnotatedAttributeItem({ web_tab: "unknown" }, { name: "d" });
  const networkItem = createAnnotatedAttributeItem({ web_tab: network.key }, { name: "e" });

  it("groups the items per form tab in the order of the forms, with the rest on the default tab", () => {
    const items = [extrasItem, itemWithoutTab, generalItem, unknownTabItem, networkItem];

    expect(createAttributeListGroups(items, entityAnnotations)).toEqual([
      { formTab: general, items: [itemWithoutTab, generalItem, unknownTabItem] },
      { formTab: network, items: [networkItem] },
      { formTab: extras, items: [extrasItem] },
    ]);
  });

  it("leaves out a form tab without items", () => {
    expect(createAttributeListGroups([extrasItem], entityAnnotations)).toEqual([
      { formTab: extras, items: [extrasItem] },
    ]);
  });

  it.each`
    situation                          | annotations
    ${"no web_tabs"}                   | ${undefined}
    ${"web_tabs with a duplicate key"} | ${{ web_tabs: [general, general] }}
  `("keeps the items in one group for a service with $situation", ({ annotations }) => {
    const items = [extrasItem, itemWithoutTab];

    expect(createAttributeListGroups(items, annotations)).toEqual([{ formTab: null, items }]);
  });
});

describe("filterAttributeListItems", () => {
  const items = ["uplink_port", "Uplink", "mtu"].map((name) =>
    createAnnotatedAttributeItem({}, { name })
  );

  it.each`
    filterText   | names
    ${"UPLINK"}  | ${["uplink_port", "Uplink"]}
    ${" port "}  | ${["uplink_port"]}
    ${"unknown"} | ${[]}
  `("finds $names with '$filterText'", ({ filterText, names }) => {
    expect(filterAttributeListItems(items, filterText).map(({ model }) => model.name)).toEqual(
      names
    );
  });
});

describe("getPathSteps", () => {
  it("gets every step down to a path, outermost first", () => {
    expect(getPathSteps(nestedAttributePath)).toEqual([
      embeddedEntity.name,
      nestedEntityPath,
      nestedAttributePath,
    ]);
  });

  it("gets only the path itself for a top-level path", () => {
    expect(getPathSteps(embeddedEntity.name)).toEqual([embeddedEntity.name]);
  });
});

describe("formatArity and formatArityInWords", () => {
  it.each`
    lower_limit | upper_limit  | arity      | arityInWords
    ${1}        | ${1}         | ${"[1]"}   | ${"exactly 1"}
    ${0}        | ${1}         | ${"[0:1]"} | ${"0 or 1"}
    ${0}        | ${null}      | ${"[0:]"}  | ${"0 or more"}
    ${1}        | ${undefined} | ${"[1:]"}  | ${"1 or more"}
    ${1}        | ${4}         | ${"[1:4]"} | ${"1 to 4"}
  `(
    "formats $lower_limit to $upper_limit as $arity, $arityInWords",
    ({ lower_limit, upper_limit, arity, arityInWords }) => {
      expect(formatArity({ lower_limit, upper_limit })).toEqual(arity);
      expect(formatArityInWords({ lower_limit, upper_limit })).toEqual(arityInWords);
    }
  );
});

describe("web_tab", () => {
  const { entityAnnotations, general, network } = Service.FormTabs;
  const embeddedEntityItem: AttributeListItem = {
    kind: "EmbeddedEntity",
    path: embeddedEntity.name,
    parentPath: "",
    model: {
      ...embeddedEntity,
      modifier: "rw",
      attribute_annotations: { web_tab: network.key },
    },
  };
  const topLevelItem = createAnnotatedAttributeItem({ web_tab: network.key });
  const rwItem = createAnnotatedAttributeItem({ web_tab: network.key }, { modifier: "rw" });
  const rItem = createAnnotatedAttributeItem({ web_tab: network.key }, { modifier: "r" });
  const nestedItem = createAnnotatedAttributeItem(
    { web_tab: network.key },
    { parentPath: embeddedEntity.name }
  );
  const unknownTabItem = createAnnotatedAttributeItem({ web_tab: "unknown" });

  it.each`
    situation                          | item                  | serviceAnnotations                  | formTab      | help
    ${"an rw+ attribute"}              | ${topLevelItem}       | ${entityAnnotations}                | ${network}   | ${words("catalog.attributes.web_tab.help.tab")({ isEmbeddedEntity: false, isInEditForm: true })}
    ${"an rw attribute"}               | ${rwItem}             | ${entityAnnotations}                | ${network}   | ${words("catalog.attributes.web_tab.help.tab")({ isEmbeddedEntity: false, isInEditForm: false })}
    ${"an r attribute"}                | ${rItem}              | ${entityAnnotations}                | ${network}   | ${words("catalog.attributes.annotations.help.notInForms")}
    ${"an rw embedded entity"}         | ${embeddedEntityItem} | ${entityAnnotations}                | ${network}   | ${words("catalog.attributes.web_tab.help.tab")({ isEmbeddedEntity: true, isInEditForm: true })}
    ${"an attribute of an entity"}     | ${nestedItem}         | ${entityAnnotations}                | ${undefined} | ${words("catalog.attributes.web_tab.help.embeddedEntity")}
    ${"an unknown tab"}                | ${unknownTabItem}     | ${entityAnnotations}                | ${undefined} | ${words("catalog.attributes.web_tab.help.unknownKey")}
    ${"a service without web_tabs"}    | ${topLevelItem}       | ${undefined}                        | ${undefined} | ${words("catalog.attributes.web_tab.help.noWebTabs")}
    ${"web_tabs with a duplicate key"} | ${topLevelItem}       | ${{ web_tabs: [general, general] }} | ${undefined} | ${words("catalog.attributes.web_tab.help.invalidWebTabs")}
  `("resolves and explains $situation", ({ item, serviceAnnotations, formTab, help }) => {
    expect(getFormTab(item, serviceAnnotations)).toEqual(formTab);
    expect(getAnnotationHelp("web_tab", item, serviceAnnotations)).toEqual(help);
  });
});

describe("unit annotations", () => {
  it.each`
    annotationKey         | type        | unitAnnotations                                 | help
    ${"web_presentation"} | ${"int"}    | ${{ web_unit: "B" }}                            | ${words("catalog.attributes.unit.help.web_presentation")}
    ${"web_unit"}         | ${"float"}  | ${{ web_unit: "B" }}                            | ${words("catalog.attributes.unit.help.web_unit")}
    ${"web_unit"}         | ${"int"}    | ${{ web_unit: "parsecs" }}                      | ${words("catalog.attributes.unit.help.unknownWebUnit")}
    ${"web_presentation"} | ${"int"}    | ${{}}                                           | ${words("catalog.attributes.unit.help.missingWebUnit")}
    ${"web_unit"}         | ${"string"} | ${{ web_unit: "B" }}                            | ${words("catalog.attributes.unit.help.notNumeric")}
    ${"web_unit_scales"}  | ${"int"}    | ${{ web_unit: "B", web_unit_scales: "iec" }}    | ${words("catalog.attributes.unit.help.web_unit_scales")}
    ${"web_unit_scales"}  | ${"int"}    | ${{ web_unit: "B", web_unit_scales: "binary" }} | ${words("catalog.attributes.unit.help.web_unit_scales.unknown")}
    ${"web_unit_scales"}  | ${"int"}    | ${{ web_unit: "MiB", web_unit_scales: "iec" }}  | ${words("catalog.attributes.unit.help.web_unit_scales.notBaseUnit")("MiB")}
    ${"web_unit_scales"}  | ${"int"}    | ${{ web_unit: "s", web_unit_scales: "metric" }} | ${words("catalog.attributes.unit.help.web_unit_scales.duration")}
    ${"web_unit_display"} | ${"int"}    | ${{ web_unit: "B", web_unit_display: "GB" }}    | ${words("catalog.attributes.unit.help.web_unit_display")("GB")}
    ${"web_unit_display"} | ${"int"}    | ${{ web_unit: "MiB", web_unit_display: "GB" }}  | ${words("catalog.attributes.unit.help.web_unit_display.notOffered")("MiB")}
  `(
    "explains $annotationKey of $unitAnnotations on type $type",
    ({ annotationKey, type, unitAnnotations, help }) => {
      const item = createAnnotatedAttributeItem(
        { web_presentation: "unit", ...unitAnnotations },
        { type }
      );

      expect(getAnnotationHelp(annotationKey, item, undefined)).toEqual(help);
    }
  );

  it.each`
    annotationKey         | help
    ${"web_presentation"} | ${words("catalog.attributes.unit.help.web_presentation.notInForms")}
    ${"web_unit"}         | ${words("catalog.attributes.unit.help.web_unit.notInForms")}
    ${"web_unit_display"} | ${words("catalog.attributes.annotations.help.notInForms")}
  `("explains $annotationKey of an r attribute without the forms", ({ annotationKey, help }) => {
    const item = createAnnotatedAttributeItem(
      { web_presentation: "unit", web_unit: "B", web_unit_display: "GB" },
      { modifier: "r" }
    );

    expect(getAnnotationHelp(annotationKey, item, undefined)).toEqual(help);
  });

  it("doesn't explain the unit keys of an attribute without web_presentation", () => {
    const item = createAnnotatedAttributeItem({ web_unit: "B" });

    expect(getAnnotationHelp("web_unit", item, undefined)).toBeNull();
  });
});

describe("documentation annotations", () => {
  const guideAnnotations = { web_presentation: "documentation", web_title: "Guide" };

  it.each`
    annotationKey         | help
    ${"web_presentation"} | ${words("catalog.attributes.documentation.help.web_presentation")}
    ${"web_title"}        | ${words("catalog.attributes.documentation.help.web_title")}
    ${"web_icon"}         | ${words("catalog.attributes.documentation.help.web_icon")}
    ${"web_order"}        | ${words("catalog.attributes.documentation.help.web_order")}
    ${"web_default_open"} | ${words("catalog.attributes.documentation.help.web_default_open")}
    ${"web_content_type"} | ${words("catalog.attributes.documentation.help.web_content_type")}
  `("explains $annotationKey", ({ annotationKey, help }) => {
    const item = createAnnotatedAttributeItem(guideAnnotations);

    expect(getAnnotationHelp(annotationKey, item, undefined)).toEqual(help);
  });

  it.each`
    situation                       | annotations                              | parentPath             | help
    ${"without a web_title"}        | ${{ web_presentation: "documentation" }} | ${""}                  | ${words("catalog.attributes.documentation.help.missingWebTitle")}
    ${"on an embedded entity"}      | ${guideAnnotations}                      | ${embeddedEntity.name} | ${words("catalog.attributes.documentation.help.embeddedEntity")}
    ${"without a web_presentation"} | ${{ web_title: "Guide" }}                | ${""}                  | ${null}
  `("gives the help for an attribute $situation", ({ annotations, parentPath, help }) => {
    const item = createAnnotatedAttributeItem(annotations, { parentPath });

    expect(getAnnotationHelp("web_icon", item, undefined)).toEqual(help);
  });
});

describe("getSuggestedValuesHelp", () => {
  const literal = { type: "literal", values: ["auto"] };

  it.each`
    situation                              | suggestion                                                      | attribute               | help
    ${"literal values"}                    | ${literal}                                                      | ${{}}                   | ${words("catalog.attributes.suggestedValues.help.literal")}
    ${"literal values for a list"}         | ${literal}                                                      | ${{ type: "string[]" }} | ${words("catalog.attributes.suggestedValues.help.literal")}
    ${"literal without a list"}            | ${{ type: "literal" }}                                          | ${{}}                   | ${words("catalog.attributes.suggestedValues.help.invalid")}
    ${"an empty literal list"}             | ${{ type: "literal", values: [] }}                              | ${{}}                   | ${words("catalog.attributes.suggestedValues.help.invalid")}
    ${"a numeric parameter name"}          | ${{ type: "parameters", parameter_name: 5 }}                    | ${{}}                   | ${words("catalog.attributes.suggestedValues.help.invalid")}
    ${"a parameter"}                       | ${{ type: "parameters", parameter_name: "regions" }}            | ${{}}                   | ${words("catalog.attributes.suggestedValues.help.parameters")}
    ${"parameters without a name"}         | ${{ type: "parameters" }}                                       | ${{}}                   | ${words("catalog.attributes.suggestedValues.help.invalid")}
    ${"a query"}                           | ${{ type: "graphql", query: { root: "nodes", value: "$.id" } }} | ${{}}                   | ${words("catalog.attributes.suggestedValues.help.graphql")("nodes")}
    ${"a query without a value"}           | ${{ type: "graphql", query: { root: "nodes" } }}                | ${{}}                   | ${words("catalog.attributes.suggestedValues.help.invalid")}
    ${"an unknown type"}                   | ${{ type: "other" }}                                            | ${{}}                   | ${words("catalog.attributes.suggestedValues.help.invalid")}
    ${"literal values for a boolean"}      | ${literal}                                                      | ${{ type: "bool" }}     | ${words("catalog.attributes.suggestedValues.help.unsupportedField")}
    ${"literal values for an r attribute"} | ${literal}                                                      | ${{ modifier: "r" }}    | ${words("catalog.attributes.annotations.help.notInForms")}
  `("explains $situation", ({ suggestion, attribute, help }) => {
    const { model } = createAnnotatedAttributeItem(
      { web_suggested_values: suggestion },
      { type: "string", ...attribute }
    );

    expect(getSuggestedValuesHelp(model)).toEqual(help);
  });
});

describe("getSuggestionPlaceholders", () => {
  const siteItem = createAnnotatedAttributeItem({}, { name: "site" });
  const readOnlyItem = createAnnotatedAttributeItem({}, { name: "read_only", modifier: "r" });
  const nestedSiteItem = createAnnotatedAttributeItem(
    {},
    { name: "site", parentPath: embeddedEntity.name }
  );
  const serviceWithSites = {
    ...service,
    attributes: [siteItem.model, readOnlyItem.model],
    embedded_entities: [{ ...embeddedEntity, attributes: [nestedSiteItem.model] }],
  };

  it.each`
    placeholder                                  | parentPath             | placeholderHelp                                                                  | sourcePath
    ${"${entity_type}"}                          | ${""}                  | ${words("catalog.attributes.suggestedValues.placeholder.entity_type")}           | ${undefined}
    ${"${identifying_attribute}"}                | ${""}                  | ${words("catalog.attributes.suggestedValues.placeholder.identifying_attribute")} | ${undefined}
    ${"${instance_id}"}                          | ${""}                  | ${words("catalog.attributes.suggestedValues.placeholder.instance_id")}           | ${undefined}
    ${"${environment}"}                          | ${""}                  | ${words("catalog.attributes.suggestedValues.placeholder.environment")}           | ${undefined}
    ${"${form.site}"}                            | ${embeddedEntity.name} | ${words("catalog.attributes.suggestedValues.placeholder.field")}                 | ${"site"}
    ${"${self.site}"}                            | ${embeddedEntity.name} | ${words("catalog.attributes.suggestedValues.placeholder.sameEntryField")}        | ${`${embeddedEntity.name}.site`}
    ${"${self.site}"}                            | ${""}                  | ${words("catalog.attributes.suggestedValues.placeholder.field")}                 | ${"site"}
    ${`\${form.${embeddedEntity.name}[0].site}`} | ${""}                  | ${words("catalog.attributes.suggestedValues.placeholder.fieldInEmbeddedEntity")} | ${embeddedEntity.name}
    ${"${form.missing}"}                         | ${""}                  | ${words("catalog.attributes.suggestedValues.placeholder.unknownField")}          | ${undefined}
    ${"${form.read_only}"}                       | ${""}                  | ${words("catalog.attributes.suggestedValues.placeholder.unknownField")}          | ${undefined}
    ${"${form.site[*]}"}                         | ${""}                  | ${words("catalog.attributes.suggestedValues.placeholder.unsupportedPath")}       | ${undefined}
    ${"${tenant}"}                               | ${""}                  | ${words("catalog.attributes.suggestedValues.placeholder.unknown")}               | ${undefined}
  `(
    "explains $placeholder of an attribute in '$parentPath'",
    ({ placeholder, parentPath, placeholderHelp, sourcePath }) => {
      const item = createAnnotatedAttributeItem(
        { web_suggested_values: { type: "parameters", parameter_name: `p_${placeholder}` } },
        { name: "uplink", parentPath }
      );
      const [{ text, help, sourceItem }, ...otherPlaceholders] = getSuggestionPlaceholders(
        item,
        serviceWithSites
      );

      expect(text).toEqual(placeholder);
      expect(help).toEqual(placeholderHelp);
      expect(sourceItem?.path).toEqual(sourcePath);
      expect(otherPlaceholders).toEqual([]);
    }
  );

  it("finds every placeholder in the filter of a query once", () => {
    const item = createAnnotatedAttributeItem({
      web_suggested_values: {
        type: "graphql",
        query: {
          root: "resources",
          filter: { environment: "${environment}", id: { contains: ["%${form.site}%"] } },
          label: "$.name-${form.site}",
          value: "$.id",
        },
      },
    });

    expect(getSuggestionPlaceholders(item, serviceWithSites).map(({ text }) => text)).toEqual([
      "${environment}",
      "${form.site}",
    ]);
  });

  it.each`
    situation                         | suggestion                                                                       | modifier
    ${"that isn't in the forms"}      | ${{ type: "parameters", parameter_name: "${form.site}" }}                        | ${"r"}
    ${"with a numeric parameter"}     | ${{ type: "parameters", parameter_name: 5 }}                                     | ${"rw"}
    ${"with a query without a value"} | ${{ type: "graphql", query: { root: "nodes", filter: { id: "${form.site}" } } }} | ${"rw"}
  `("finds none for an attribute $situation", ({ suggestion, modifier }) => {
    const item = createAnnotatedAttributeItem({ web_suggested_values: suggestion }, { modifier });

    expect(getSuggestionPlaceholders(item, serviceWithSites)).toEqual([]);
  });
});
