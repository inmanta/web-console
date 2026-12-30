import React, { Fragment } from "react";
import { Button, Content, DescriptionList, Flex, Stack, StackItem } from "@patternfly/react-core";
import { words } from "@inmanta/web-console-core";
import type { AttributeModel } from "@inmanta/web-console-core";
import { resolveUnitField } from "@inmanta/web-console-core/Domain/Unit";
import { UnitValue } from "@inmanta/web-console-feature-lsm/Components/UnitValue";
import { DescriptionListField } from "./DescriptionListField";
import { InlineCode } from "./InlineCode";
import { JsonValueCode } from "./JsonValueCode";
import { ModifierHelp } from "./ModifierHelp";
import { ValidationDescription } from "./ValidationDescription";
import { formatArity, formatArityInWords, getLabeledDefaultValueSuggestion } from "./helpers";
import { ATTRIBUTE_PATH_SEPARATOR, DESCRIPTION_LIST_TERM_WIDTH } from "./types";
import type { ArityLimits, AttributeListItem } from "./types";

interface Props {
  item: AttributeListItem;
  isStrictModifierEnforcement: boolean;
  onSelect: (path: string) => void;
  onOpenRelatedService: (serviceName: string) => void;
}

/**
 * The fields the model sets on an attribute, embedded entity or inter-service relation, one row
 * each. Only fields with a value show, and the terms that need explaining open a popover.
 *
 * @props {Props} props - The component props
 *  @prop {AttributeListItem} item - The item to show the fields of
 *  @prop {boolean} isStrictModifierEnforcement - Whether the service enforces modifiers in embedded entities
 *  @prop {(path: string) => void} onSelect - Called with the path of the key attribute to show
 *  @prop {(serviceName: string) => void} onOpenRelatedService - Called with the name of the service to go to
 *
 * @returns {React.FC<Props>} The fields
 */
export const AttributeFields: React.FC<Props> = ({
  item,
  isStrictModifierEnforcement,
  onSelect,
  onOpenRelatedService,
}) => {
  const isInEmbeddedEntity = item.parentPath !== "";
  const modifierField = (
    <DescriptionListField
      term={words("catalog.attributes.modifier")}
      help={
        <ModifierHelp
          isInEmbeddedEntity={isInEmbeddedEntity}
          isStrictModifierEnforcement={isStrictModifierEnforcement}
        />
      }
    >
      <InlineCode>{item.model.modifier}</InlineCode>
    </DescriptionListField>
  );

  const renderFields = (): React.ReactNode => {
    switch (item.kind) {
      case "Attribute": {
        const { type } = item.model;

        return (
          <>
            <DescriptionListField term={words("type")}>{type}</DescriptionListField>
            {modifierField}
            {renderDefaultValueField(item.model)}
            {renderValidationField(item.model)}
          </>
        );
      }
      case "EmbeddedEntity": {
        const { type, key_attributes } = item.model;

        return (
          <>
            {type && <DescriptionListField term={words("type")}>{type}</DescriptionListField>}
            {renderArityField(item.model, isInEmbeddedEntity)}
            {modifierField}
            {key_attributes && key_attributes.length > 0 && (
              <DescriptionListField
                term={words("catalog.attributes.keyAttributes")}
                help={words("catalog.attributes.keyAttributes.help")}
              >
                {key_attributes.map((name, position) => (
                  <Fragment key={name}>
                    {position > 0 && words("catalog.attributes.listSeparator")}
                    <Button
                      variant="link"
                      isInline
                      onClick={() => onSelect(`${item.path}${ATTRIBUTE_PATH_SEPARATOR}${name}`)}
                    >
                      {name}
                    </Button>
                  </Fragment>
                ))}
              </DescriptionListField>
            )}
          </>
        );
      }
      case "InterServiceRelation": {
        const relatedServiceName = item.model.entity_type;

        return (
          <>
            <DescriptionListField term={words("catalog.attributes.relatedService")}>
              <Button
                variant="link"
                isInline
                onClick={() => onOpenRelatedService(relatedServiceName)}
              >
                {relatedServiceName}
              </Button>
            </DescriptionListField>
            {renderArityField(item.model, isInEmbeddedEntity)}
            {modifierField}
          </>
        );
      }
    }
  };

  return (
    <DescriptionList
      isHorizontal
      isCompact
      horizontalTermWidthModifier={DESCRIPTION_LIST_TERM_WIDTH}
    >
      {renderFields()}
    </DescriptionList>
  );
};

const renderDefaultValueField = (attribute: AttributeModel): React.ReactNode => {
  if (!attribute.default_value_set) {
    return null;
  }

  return (
    <DescriptionListField term={words("catalog.attributes.defaultValue")}>
      {renderDefaultValue(attribute)}
    </DescriptionListField>
  );
};

const renderDefaultValue = (attribute: AttributeModel): React.ReactNode => {
  const { default_value } = attribute;
  const resolvedUnit = resolveUnitField(attribute);

  if (resolvedUnit?.ok && typeof default_value === "number") {
    return <UnitValue value={default_value} config={resolvedUnit.config} />;
  }

  const valueAsSent = (
    <JsonValueCode name={words("catalog.attributes.defaultValue")} value={default_value} />
  );
  const labeledSuggestion = getLabeledDefaultValueSuggestion(attribute);

  if (labeledSuggestion === undefined) {
    return valueAsSent;
  }

  return (
    <Flex alignItems={{ default: "alignItemsCenter" }} columnGap={{ default: "columnGapSm" }}>
      {valueAsSent} <Content component="small">{labeledSuggestion.label}</Content>
    </Flex>
  );
};

const renderValidationField = (attribute: AttributeModel): React.ReactNode => {
  const term = words("catalog.attributes.validation");
  const help = words("catalog.attributes.validation.help");

  switch (attribute.validation_type) {
    case undefined:
    case null:
      return null;
    case "enum":
    case "enum?":
    case "enum[]":
    case "enum[]?": {
      const isList = attribute.validation_type.includes("[]");
      const isEmptyValueAllowed = attribute.validation_type.endsWith("?");

      return (
        <DescriptionListField term={term} help={help}>
          {isEmptyValueAllowed && (
            <>
              <InlineCode>{attribute.validation_type}</InlineCode>
              {words("catalog.attributes.nameValueSeparator")}
            </>
          )}
          {words(
            isList ? "catalog.attributes.validation.anyOf" : "catalog.attributes.validation.oneOf"
          )}{" "}
          {Object.keys(attribute.validation_parameters.names).map((name, position) => (
            <Fragment key={name}>
              {position > 0 && words("catalog.attributes.listSeparator")}
              <InlineCode>{name}</InlineCode>
            </Fragment>
          ))}
        </DescriptionListField>
      );
    }
    default:
      return (
        <DescriptionListField term={term} help={help}>
          <ValidationDescription
            validationType={attribute.validation_type}
            validationParameters={attribute.validation_parameters ?? {}}
          />
        </DescriptionListField>
      );
  }
};

const renderArityField = (limits: ArityLimits, isInEmbeddedEntity: boolean): React.ReactNode => {
  const arity = formatArity(limits);

  return (
    <DescriptionListField
      term={words("catalog.attributes.arity")}
      help={
        <Stack hasGutter>
          <StackItem>
            {words("catalog.attributes.arity.help")(
              arity,
              formatArityInWords(limits),
              isInEmbeddedEntity
            )}
          </StackItem>
          <StackItem>{words("catalog.attributes.arity.help.notation")}</StackItem>
        </Stack>
      }
    >
      <InlineCode>{arity}</InlineCode>
    </DescriptionListField>
  );
};
