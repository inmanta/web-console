import type { AttributeAnnotations, AttributeModel } from "@inmanta/web-console-core";
import { Service } from "@inmanta/web-console-test-utils";
import { getDocumentationAttributeDescriptors } from "./documentationAttributes";

const [attribute] = Service.a.attributes;

const createDocumentationAttribute = (
  name: string,
  annotations: AttributeAnnotations = {}
): AttributeModel => ({
  ...attribute,
  name,
  attribute_annotations: { web_presentation: "documentation", web_title: name, ...annotations },
});

const getAttributeNames = (attributes: AttributeModel[]) =>
  getDocumentationAttributeDescriptors(attributes).map(({ attributeName }) => attributeName);

const getInitiallyOpenAttributeNames = (attributes: AttributeModel[]) =>
  getDocumentationAttributeDescriptors(attributes)
    .filter(({ isInitiallyOpen }) => isInitiallyOpen)
    .map(({ attributeName }) => attributeName);

describe("getDocumentationAttributeDescriptors", () => {
  it("describes the section of an attribute", () => {
    expect(
      getDocumentationAttributeDescriptors([
        createDocumentationAttribute("guide", { web_title: "Guide", web_icon: "FaInfo" }),
      ])
    ).toEqual([
      { attributeName: "guide", title: "Guide", iconName: "FaInfo", isInitiallyOpen: true },
    ]);
  });

  it("leaves out attributes without the documentation presentation or a title", () => {
    expect(
      getAttributeNames([
        { ...attribute, attribute_annotations: undefined },
        createDocumentationAttribute("no_title", { web_title: undefined }),
        createDocumentationAttribute("empty_title", { web_title: "" }),
        createDocumentationAttribute("unit", { web_presentation: "unit" }),
        createDocumentationAttribute("guide"),
      ])
    ).toEqual(["guide"]);
  });

  it.each([undefined, ""])("falls back to the book icon for the icon %o", (web_icon) => {
    const [descriptor] = getDocumentationAttributeDescriptors([
      createDocumentationAttribute("guide", { web_icon }),
    ]);

    expect(descriptor.iconName).toEqual("FaBook");
  });

  it("sorts by web_order, then the attributes without one or with -1 in the order of the model", () => {
    const attributes = [
      createDocumentationAttribute("x"),
      createDocumentationAttribute("third", { web_order: 3 }),
      createDocumentationAttribute("b", { web_order: -1 }),
      createDocumentationAttribute("first", { web_order: 0 }),
      createDocumentationAttribute("a"),
    ];

    expect(getAttributeNames(attributes)).toEqual(["first", "third", "x", "b", "a"]);
    expect(attributes.map(({ name }) => name)).toEqual(["x", "third", "b", "first", "a"]);
  });

  it("opens the first section when no attribute has web_default_open", () => {
    expect(
      getInitiallyOpenAttributeNames([
        createDocumentationAttribute("second", { web_order: 2, web_default_open: false }),
        createDocumentationAttribute("first", { web_order: 1 }),
      ])
    ).toEqual(["first"]);
  });

  it("opens only the sections with web_default_open when there are any", () => {
    expect(
      getInitiallyOpenAttributeNames([
        createDocumentationAttribute("first"),
        createDocumentationAttribute("second", { web_default_open: true }),
        createDocumentationAttribute("third", { web_default_open: true }),
      ])
    ).toEqual(["second", "third"]);
  });
});
