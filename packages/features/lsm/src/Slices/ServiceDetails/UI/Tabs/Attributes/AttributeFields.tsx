import React, { Fragment } from "react";
import {
  Button,
  DescriptionList,
  DescriptionListDescription,
  DescriptionListGroup,
  DescriptionListTerm,
  DescriptionListTermHelpText,
  DescriptionListTermHelpTextButton,
  Popover,
  Stack,
  StackItem,
} from "@patternfly/react-core";
import { words } from "@inmanta/web-console-core";
import type { AttributeModel } from "@inmanta/web-console-core";
import { DefaultValue } from "./DefaultValue";
import { InlineCode } from "./InlineCode";
import { ModifierHelp } from "./ModifierHelp";
import { ValidationDescription } from "./ValidationDescription";
import { formatArity, formatArityInWords } from "./helpers";
import { ATTRIBUTE_PATH_SEPARATOR } from "./types";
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
  const modifierField = renderField(
    words("catalog.attributes.modifier"),
    <InlineCode>{item.model.modifier}</InlineCode>,
    <ModifierHelp
      isInEmbeddedEntity={isInEmbeddedEntity}
      isStrictModifierEnforcement={isStrictModifierEnforcement}
    />
  );

  switch (item.kind) {
    case "Attribute": {
      const { type, default_value, default_value_set } = item.model;

      return (
        <DescriptionList isHorizontal isCompact>
          {renderField(words("type"), type)}
          {modifierField}
          {default_value_set &&
            renderField(
              words("catalog.attributes.defaultValue"),
              <DefaultValue value={default_value} />
            )}
          {renderValidationField(item.model)}
        </DescriptionList>
      );
    }
    case "EmbeddedEntity": {
      const { type, key_attributes } = item.model;

      return (
        <DescriptionList isHorizontal isCompact>
          {type && renderField(words("type"), type)}
          {renderArityField(item.model, isInEmbeddedEntity)}
          {modifierField}
          {key_attributes &&
            key_attributes.length > 0 &&
            renderField(
              words("catalog.attributes.keyAttributes"),
              key_attributes.map((name, position) => (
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
              )),
              words("catalog.attributes.keyAttributes.help")
            )}
        </DescriptionList>
      );
    }
    case "InterServiceRelation": {
      const relatedServiceName = item.model.entity_type;

      return (
        <DescriptionList isHorizontal isCompact>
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
          {renderArityField(item.model, isInEmbeddedEntity)}
          {modifierField}
        </DescriptionList>
      );
    }
  }
};

const renderValidationField = (attribute: AttributeModel): React.ReactNode => {
  const term = words("catalog.attributes.validation");

  switch (attribute.validation_type) {
    case undefined:
    case null:
      return null;
    case "enum":
    case "enum?":
    case "enum[]":
    case "enum[]?": {
      const isList = attribute.validation_type.includes("[]");

      return renderField(
        term,
        <>
          {words(
            isList ? "catalog.attributes.validation.anyOf" : "catalog.attributes.validation.oneOf"
          )}{" "}
          {Object.keys(attribute.validation_parameters.names).map((name, position) => (
            <Fragment key={name}>
              {position > 0 && words("catalog.attributes.listSeparator")}
              <InlineCode>{name}</InlineCode>
            </Fragment>
          ))}
        </>
      );
    }
    default:
      return renderField(
        term,
        <ValidationDescription
          validationType={attribute.validation_type}
          validationParameters={attribute.validation_parameters ?? {}}
        />,
        words("catalog.attributes.validation.help")
      );
  }
};

const renderArityField = (limits: ArityLimits, isInEmbeddedEntity: boolean): React.ReactNode => {
  const arity = formatArity(limits);

  return renderField(
    words("catalog.attributes.arity"),
    <InlineCode>{arity}</InlineCode>,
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
  );
};

const renderField = (
  term: string,
  description: React.ReactNode,
  help?: React.ReactNode
): React.ReactNode => (
  <DescriptionListGroup>
    {help ? (
      <DescriptionListTermHelpText>
        <Popover headerContent={term} bodyContent={help}>
          <DescriptionListTermHelpTextButton>{term}</DescriptionListTermHelpTextButton>
        </Popover>
      </DescriptionListTermHelpText>
    ) : (
      <DescriptionListTerm>{term}</DescriptionListTerm>
    )}
    <DescriptionListDescription>{description}</DescriptionListDescription>
  </DescriptionListGroup>
);
