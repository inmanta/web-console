import { Service } from "@inmanta/web-console-test-utils";
import { createAttributeListItems, getPathSteps } from "./helpers";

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
    });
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
