import React from "react";
import {
  Content,
  Divider,
  DrawerHead,
  DrawerPanelBody,
  Flex,
  Stack,
  StackItem,
  Title,
} from "@patternfly/react-core";
import { words } from "@inmanta/web-console-core";
import type { EntityAnnotations } from "@inmanta/web-console-core";
import { PreviousNextButtons } from "@inmanta/web-console-ui/Components/PreviousNextButtons";
import { AnnotationsSection } from "./AnnotationsSection";
import { AttributeFields } from "./AttributeFields";
import type { AttributeListItem } from "./types";

interface Props {
  item: AttributeListItem;
  previousPath: string | null;
  nextPath: string | null;
  isStrictModifierEnforcement: boolean;
  entityAnnotations?: EntityAnnotations;
  onSelect: (path: string) => void;
  onOpenRelatedService: (serviceName: string) => void;
}

/**
 * The selected attribute, embedded entity or inter-service relation: its name, with "Previous"
 * and "Next" to step through the list, then its description, fields and annotations. An
 * inter-service relation links to its related service.
 *
 * @props {Props} props - The component props
 *  @prop {AttributeListItem} item - The selected item
 *  @prop {string | null} previousPath - The path of the item above it in the list, null for the first
 *  @prop {string | null} nextPath - The path of the item below it in the list, null for the last
 *  @prop {boolean} isStrictModifierEnforcement - Whether the service enforces modifiers in embedded entities
 *  @prop {EntityAnnotations} [entityAnnotations] - The annotations of the service, which hold its form tabs
 *  @prop {(path: string) => void} onSelect - Called with the path of the item to show
 *  @prop {(serviceName: string) => void} onOpenRelatedService - Called with the name of the service to go to
 *
 * @returns {React.FC<Props>} The attribute details
 */
export const AttributeDetails: React.FC<Props> = ({
  item,
  previousPath,
  nextPath,
  isStrictModifierEnforcement,
  entityAnnotations,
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
      {/* The key collapses expanded values again when another item is selected. */}
      <Stack key={item.path} hasGutter>
        <StackItem>
          <AttributeFields
            item={item}
            isStrictModifierEnforcement={isStrictModifierEnforcement}
            onSelect={onSelect}
            onOpenRelatedService={onOpenRelatedService}
          />
        </StackItem>
        <StackItem>
          <AnnotationsSection item={item} entityAnnotations={entityAnnotations} />
        </StackItem>
      </Stack>
    </DrawerPanelBody>
  </>
);
