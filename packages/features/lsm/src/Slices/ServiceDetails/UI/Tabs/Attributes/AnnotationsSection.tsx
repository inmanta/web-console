import React from "react";
import {
  Button,
  Content,
  DescriptionList,
  Divider,
  Flex,
  FlexItem,
  Label,
  LabelGroup,
  Popover,
  Stack,
  StackItem,
} from "@patternfly/react-core";
import { HelpIcon } from "@patternfly/react-icons";
import { words } from "@inmanta/web-console-core";
import type { EntityAnnotations, ServiceModel } from "@inmanta/web-console-core";
import { resolveUnitField } from "@inmanta/web-console-core/Domain/Unit";
import type { JsonValue } from "@inmanta/web-console-core/Language";
import { DynamicFAIcon } from "@inmanta/web-console-ui/Components/FaIcon";
import { DescriptionListField } from "./DescriptionListField";
import { JsonValueCode } from "./JsonValueCode";
import { LabeledSuggestion } from "./LabeledSuggestion";
import { SuggestedValuesHelp } from "./SuggestedValuesHelp";
import { getAnnotationHelp, getFormTab, getLiteralSuggestions } from "./helpers";
import { COLLAPSED_SUGGESTED_VALUES_MAX_COUNT, DESCRIPTION_LIST_TERM_WIDTH } from "./types";
import type { AttributeListItem } from "./types";

interface Props {
  item: AttributeListItem;
  service: ServiceModel;
  onSelect: (path: string) => void;
}

/**
 * The annotations of an attribute, embedded entity or inter-service relation, one row per key in the
 * order of the API. A key the web console uses opens a popover that says what it does. Without
 * annotations nothing shows.
 *
 * @props {Props} props - The component props
 *  @prop {AttributeListItem} item - The item to show the annotations of
 *  @prop {ServiceModel} service - The service of the item, which decides what the annotations do
 *  @prop {(path: string) => void} onSelect - Called with the path of an item that the help links to
 *
 * @returns {React.FC<Props>} The annotations section
 */
export const AnnotationsSection: React.FC<Props> = ({ item, service, onSelect }) => {
  const annotations = Object.entries(item.model.attribute_annotations ?? {});

  if (annotations.length === 0) {
    return null;
  }

  return (
    <Stack hasGutter>
      <StackItem>
        <Flex
          alignItems={{ default: "alignItemsCenter" }}
          columnGap={{ default: "columnGapSm" }}
          flexWrap={{ default: "nowrap" }}
        >
          <FlexItem>
            <Content component="small" isEditorial role="heading" aria-level={3}>
              {words("catalog.attributes.annotations")}
            </Content>
          </FlexItem>
          <Popover
            headerContent={words("catalog.attributes.annotations")}
            headerComponent="h3"
            bodyContent={
              <Stack hasGutter>
                <StackItem>{words("catalog.attributes.annotations.help")}</StackItem>
                <StackItem>{words("catalog.attributes.annotations.help.terms")}</StackItem>
              </Stack>
            }
          >
            <Button
              variant="plain"
              hasNoPadding
              icon={<HelpIcon />}
              aria-label={words("catalog.attributes.annotations.helpButton")}
            />
          </Popover>
          <FlexItem grow={{ default: "grow" }}>
            <Divider />
          </FlexItem>
        </Flex>
      </StackItem>
      <StackItem>
        <DescriptionList
          isHorizontal
          isCompact
          horizontalTermWidthModifier={DESCRIPTION_LIST_TERM_WIDTH}
        >
          {annotations.map(([key, value]) => (
            <DescriptionListField
              key={key}
              term={key}
              help={renderAnnotationHelp(key, item, service, onSelect)}
            >
              {renderAnnotationValue(key, value, item, service)}
            </DescriptionListField>
          ))}
        </DescriptionList>
      </StackItem>
    </Stack>
  );
};

const renderAnnotationValue = (
  annotationKey: string,
  value: JsonValue,
  item: AttributeListItem,
  service: ServiceModel
): React.ReactNode => {
  const valueAsSent = <JsonValueCode name={annotationKey} value={value} />;

  if (annotationKey === "web_tab") {
    return (
      <Flex alignItems={{ default: "alignItemsCenter" }} columnGap={{ default: "columnGapSm" }}>
        {valueAsSent}
        {renderFormTab(item, service.entity_annotations)}
      </Flex>
    );
  }

  const literalSuggestions =
    annotationKey === "web_suggested_values" && item.kind === "Attribute"
      ? getLiteralSuggestions(item.model)
      : [];

  if (literalSuggestions.length === 0) {
    return valueAsSent;
  }

  return (
    <LabelGroup
      numLabels={COLLAPSED_SUGGESTED_VALUES_MAX_COUNT}
      collapsedText={words("catalog.attributes.suggestedValues.more")}
      expandedText={words("showLess")}
      aria-label={words("catalog.attributes.suggestedValues")}
    >
      {literalSuggestions.map((suggestion, position) => (
        <Label key={`${position}-${suggestion.value}`} isCompact variant="outline">
          {suggestion.label === suggestion.value ? (
            suggestion.label
          ) : (
            <LabeledSuggestion suggestion={suggestion} />
          )}
        </Label>
      ))}
    </LabelGroup>
  );
};

const renderAnnotationHelp = (
  annotationKey: string,
  item: AttributeListItem,
  service: ServiceModel,
  onSelect: (path: string) => void
): React.ReactNode => {
  if (annotationKey === "web_suggested_values" && item.kind === "Attribute") {
    return <SuggestedValuesHelp item={item} service={service} onSelect={onSelect} />;
  }

  const help = getAnnotationHelp(annotationKey, item, service.entity_annotations);
  const resolvedUnit =
    annotationKey === "web_unit" && item.kind === "Attribute" ? resolveUnitField(item.model) : null;

  if (!resolvedUnit?.ok) {
    return help;
  }

  const { offeredUnits } = resolvedUnit.config;

  return (
    <Stack hasGutter>
      <StackItem>{help}</StackItem>
      <StackItem>
        <LabelGroup
          numLabels={offeredUnits.length}
          aria-label={words("catalog.attributes.unit.offeredUnits")}
        >
          {offeredUnits.map((unit) => (
            <Label key={unit} isCompact>
              {unit}
            </Label>
          ))}
        </LabelGroup>
      </StackItem>
    </Stack>
  );
};

const renderFormTab = (
  item: AttributeListItem,
  entityAnnotations: EntityAnnotations | undefined
): React.ReactNode => {
  const formTab = getFormTab(item, entityAnnotations);

  if (formTab === undefined) {
    return null;
  }

  return (
    <>
      <Label isCompact icon={formTab.icon && <DynamicFAIcon icon={formTab.icon} isInline />}>
        {formTab.label}
      </Label>
      <Content component="small">
        {formTab.icon || words("catalog.attributes.web_tab.noIcon")}
      </Content>
    </>
  );
};
