import React from "react";
import { Button, List, ListItem, Stack, StackItem } from "@patternfly/react-core";
import { words } from "@inmanta/web-console-core";
import type { ServiceModel } from "@inmanta/web-console-core";
import { InlineCode } from "./InlineCode";
import {
  getLiteralSuggestions,
  getSuggestedValuesHelp,
  getSuggestionPlaceholders,
} from "./helpers";
import type { AttributeItem } from "./types";

interface Props {
  item: AttributeItem;
  service: ServiceModel;
  onSelect: (path: string) => void;
}

/**
 * What the `web_suggested_values` of an attribute does, which value each label stores, and what each
 * `${...}` placeholder stands for. A placeholder that reads a field links to that field in the list.
 *
 * @props {Props} props - The component props
 *  @prop {AttributeItem} item - The attribute with the suggested values
 *  @prop {ServiceModel} service - The service of the attribute, which holds the fields the placeholders read
 *  @prop {(path: string) => void} onSelect - Called with the path of the field to show
 *
 * @returns {React.FC<Props>} The suggested values help
 */
export const SuggestedValuesHelp: React.FC<Props> = ({ item, service, onSelect }) => {
  const placeholders = getSuggestionPlaceholders(item, service);
  const labeledSuggestions = getLiteralSuggestions(item.model).filter(
    ({ label, value }) => label !== value
  );

  return (
    <Stack hasGutter>
      <StackItem>{getSuggestedValuesHelp(item.model)}</StackItem>
      {labeledSuggestions.length > 0 && (
        <StackItem>
          {words("catalog.attributes.suggestedValues.storedValues.help")}
          <List isPlain>
            {labeledSuggestions.map(({ label, value }, position) => (
              <ListItem key={`${position}-${value}`}>
                {label}
                {words("catalog.attributes.nameValueSeparator")}
                <InlineCode>{value}</InlineCode>
              </ListItem>
            ))}
          </List>
        </StackItem>
      )}
      {placeholders.length > 0 && (
        <StackItem>
          {words("catalog.attributes.suggestedValues.placeholders.help")}
          <List isPlain>
            {placeholders.map(({ text, help, sourceItem }) => (
              <ListItem key={text}>
                <InlineCode>{text}</InlineCode>
                {words("catalog.attributes.nameValueSeparator")}
                {help}
                {sourceItem && (
                  <>
                    {" "}
                    <Button variant="link" isInline onClick={() => onSelect(sourceItem.path)}>
                      {sourceItem.model.name}
                    </Button>
                  </>
                )}
              </ListItem>
            ))}
          </List>
        </StackItem>
      )}
    </Stack>
  );
};
