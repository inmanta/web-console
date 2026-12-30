import React from "react";
import { List, ListItem, Stack, StackItem } from "@patternfly/react-core";
import { words } from "@inmanta/web-console-core";
import { InlineCode } from "./InlineCode";
import { MODIFIERS } from "./types";

interface Props {
  isInEmbeddedEntity: boolean;
  isStrictModifierEnforcement: boolean;
}

/**
 * What each modifier means. Inside an embedded entity it also says whether the orchestrator enforces
 * the modifiers.
 *
 * @props {Props} props - The component props
 *  @prop {boolean} isInEmbeddedEntity - Whether the selected item belongs to an embedded entity
 *  @prop {boolean} isStrictModifierEnforcement - Whether the service enforces modifiers in embedded entities
 *
 * @returns {React.FC<Props>} The modifier help
 */
export const ModifierHelp: React.FC<Props> = ({
  isInEmbeddedEntity,
  isStrictModifierEnforcement,
}) => (
  <Stack hasGutter>
    <StackItem>
      <List isPlain>
        {MODIFIERS.map((modifier) => (
          <ListItem key={modifier}>
            <InlineCode>{modifier}</InlineCode>
            {words("catalog.attributes.nameValueSeparator")}
            {words(`catalog.attributes.modifier.help.${modifier}`)}
          </ListItem>
        ))}
      </List>
    </StackItem>
    {isInEmbeddedEntity && (
      <StackItem>
        {words("catalog.attributes.modifier.help.embeddedEntity")(isStrictModifierEnforcement)}
      </StackItem>
    )}
  </Stack>
);
