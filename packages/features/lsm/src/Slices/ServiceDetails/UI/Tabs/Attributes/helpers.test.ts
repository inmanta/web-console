import { Service } from "@inmanta/web-console-test-utils";
import { createAttributeListItems, formatArity, formatArityInWords, getPathSteps } from "./helpers";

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
