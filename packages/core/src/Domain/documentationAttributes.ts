import { AttributeModel } from "./ServiceModel";

/**
 * An attribute whose value shows as a section of the Documentation tab of an instance.
 */
export interface DocumentationAttributeDescriptor {
  attributeName: string;

  /** The title of the section. */
  title: string;

  /** The icon of the section, a React Icons Font Awesome icon, e.g. "FaBook". */
  iconName: string;

  /** Whether the section is open when the tab opens. */
  isInitiallyOpen: boolean;
}

/**
 * Gets which of a service's own attributes, not those of its embedded entities, show on the
 * Documentation tab of its instances, in the order of their sections: by ascending `web_order`, then
 * the attributes without one, or with -1, in the order of the model. Only attributes with
 * `web_presentation: "documentation"` and a `web_title` count. Without any `web_default_open`, the
 * first section is the one that starts open.
 */
export const getDocumentationAttributeDescriptors = (
  attributes: AttributeModel[]
): DocumentationAttributeDescriptor[] => {
  const documentationAttributes = attributes
    .filter(
      ({ attribute_annotations }) =>
        attribute_annotations?.web_presentation === "documentation" &&
        attribute_annotations.web_title
    )
    .sort((attributeA, attributeB) => getSectionOrder(attributeA) - getSectionOrder(attributeB));
  const hasDefaultOpenSection = documentationAttributes.some(
    ({ attribute_annotations }) => attribute_annotations?.web_default_open
  );

  return documentationAttributes.map(({ name, attribute_annotations }, position) => ({
    attributeName: name,
    title: attribute_annotations?.web_title ?? "",
    iconName: attribute_annotations?.web_icon || "FaBook",
    isInitiallyOpen: hasDefaultOpenSection
      ? Boolean(attribute_annotations?.web_default_open)
      : position === 0,
  }));
};

const getSectionOrder = ({ attribute_annotations }: AttributeModel): number => {
  const order = attribute_annotations?.web_order;

  return order === undefined || order === -1 ? Number.MAX_SAFE_INTEGER : order;
};
