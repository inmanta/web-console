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
import type { EntityAnnotations } from "@inmanta/web-console-core";
import { resolveUnitField } from "@inmanta/web-console-core/Domain/Unit";
import { DynamicFAIcon } from "@inmanta/web-console-ui/Components/FaIcon";
import { DescriptionListField } from "./DescriptionListField";
import { JsonValueCode } from "./JsonValueCode";
import { getAnnotationHelp, getFormTab } from "./helpers";
import { DESCRIPTION_LIST_TERM_WIDTH } from "./types";
import type { AttributeListItem } from "./types";

interface Props {
  item: AttributeListItem;
  entityAnnotations?: EntityAnnotations;
}

/**
 * The annotations of an attribute, embedded entity or inter-service relation, one row per key in the
 * order of the API. A key the web console uses opens a popover that says what it does. Without
 * annotations nothing shows.
 *
 * @props {Props} props - The component props
 *  @prop {AttributeListItem} item - The item to show the annotations of
 *  @prop {EntityAnnotations} [entityAnnotations] - The annotations of the service, which hold its form tabs
 *
 * @returns {React.FC<Props>} The annotations section
 */
export const AnnotationsSection: React.FC<Props> = ({ item, entityAnnotations }) => {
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
              help={renderAnnotationHelp(key, item, entityAnnotations)}
            >
              {key === "web_tab" ? (
                <Flex
                  alignItems={{ default: "alignItemsCenter" }}
                  columnGap={{ default: "columnGapSm" }}
                >
                  <JsonValueCode name={key} value={value} />
                  {renderFormTab(item, entityAnnotations)}
                </Flex>
              ) : (
                <JsonValueCode name={key} value={value} />
              )}
            </DescriptionListField>
          ))}
        </DescriptionList>
      </StackItem>
    </Stack>
  );
};

const renderAnnotationHelp = (
  annotationKey: string,
  item: AttributeListItem,
  entityAnnotations: EntityAnnotations | undefined
): React.ReactNode => {
  const help = getAnnotationHelp(annotationKey, item, entityAnnotations);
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
