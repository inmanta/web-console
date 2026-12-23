import React from "react";
import {
  Button,
  Content,
  DescriptionList,
  DescriptionListDescription,
  DescriptionListGroup,
  DescriptionListTerm,
  Divider,
  DrawerHead,
  DrawerPanelBody,
  Flex,
  Title,
} from "@patternfly/react-core";
import { words } from "@inmanta/web-console-core";
import { PreviousNextButtons } from "@inmanta/web-console-ui/Components/PreviousNextButtons";
import { InlineCode } from "./InlineCode";
import type { AttributeListItem } from "./types";

interface Props {
  item: AttributeListItem;
  previousPath: string | null;
  nextPath: string | null;
  onSelect: (path: string) => void;
  onOpenRelatedService: (serviceName: string) => void;
}

/**
 * The selected attribute, embedded entity or inter-service relation: its name, with "Previous"
 * and "Next" to step through the list, then its description and fields. An inter-service relation
 * links to its related service.
 *
 * @props {Props} props - The component props
 *  @prop {AttributeListItem} item - The selected item
 *  @prop {string | null} previousPath - The path of the item above it in the list, null for the first
 *  @prop {string | null} nextPath - The path of the item below it in the list, null for the last
 *  @prop {(path: string) => void} onSelect - Called with the path of the item to show
 *  @prop {(serviceName: string) => void} onOpenRelatedService - Called with the name of the service to go to
 *
 * @returns {React.FC<Props>} The attribute details
 */
export const AttributeDetails: React.FC<Props> = ({
  item,
  previousPath,
  nextPath,
  onSelect,
  onOpenRelatedService,
}) => (
  <>
    <DrawerHead>
      <Flex
        justifyContent={{ default: "justifyContentSpaceBetween" }}
        alignItems={{ default: "alignItemsCenter" }}
        flexWrap={{ default: "nowrap" }}
      >
        <Title headingLevel="h2" size="lg">
          {item.model.name}
        </Title>
        <PreviousNextButtons
          onPrevious={previousPath === null ? null : () => onSelect(previousPath)}
          onNext={nextPath === null ? null : () => onSelect(nextPath)}
        />
      </Flex>
    </DrawerHead>
    <Divider inset={{ default: "insetMd" }} />
    <DrawerPanelBody>
      <Content component="p">
        {item.model.description || words("catalog.attributes.description.empty")}
      </Content>
      <DescriptionList isHorizontal isCompact>
        {renderFields(item, onOpenRelatedService)}
      </DescriptionList>
    </DrawerPanelBody>
  </>
);

const renderFields = (
  item: AttributeListItem,
  onOpenRelatedService: (serviceName: string) => void
): React.ReactNode => {
  switch (item.kind) {
    case "Attribute":
      return (
        <>
          {renderField(words("type"), item.model.type)}
          {renderModifierField(item.model.modifier)}
        </>
      );
    case "EmbeddedEntity":
      return (
        <>
          {item.model.type && renderField(words("type"), item.model.type)}
          {renderModifierField(item.model.modifier)}
        </>
      );
    case "InterServiceRelation": {
      const relatedServiceName = item.model.entity_type;

      return (
        <>
          {renderField(
            words("catalog.attributes.relatedService"),
            <Button
              variant="link"
              isInline
              onClick={() => onOpenRelatedService(relatedServiceName)}
            >
              {relatedServiceName}
            </Button>
          )}
          {renderModifierField(item.model.modifier)}
        </>
      );
    }
  }
};

const renderModifierField = (modifier: string): React.ReactNode =>
  renderField(words("catalog.attributes.modifier"), <InlineCode>{modifier}</InlineCode>);

const renderField = (term: string, description: React.ReactNode): React.ReactNode => (
  <DescriptionListGroup>
    <DescriptionListTerm>{term}</DescriptionListTerm>
    <DescriptionListDescription>{description}</DescriptionListDescription>
  </DescriptionListGroup>
);
