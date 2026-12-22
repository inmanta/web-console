import React from "react";
import { Stack, StackItem } from "@patternfly/react-core";
import { words } from "@inmanta/web-console-core";
import { InlineCode } from "./InlineCode";

interface Props {
  validationType: string;
  validationParameters: Record<string, unknown>;
}

/**
 * The validation type of an attribute with its parameters, as the API sends them. The model can use
 * any type of a few Python modules, so the types are not translated.
 *
 * @props {Props} props - The component props
 *  @prop {string} validationType - The validation type as the API sends it, e.g. `pydantic.conint?`
 *  @prop {Record<string, unknown>} validationParameters - The parameters of the validation type
 *
 * @returns {React.FC<Props>} The validation
 */
export const ValidationDescription: React.FC<Props> = ({
  validationType,
  validationParameters,
}) => (
  <Stack>
    <StackItem>
      <InlineCode>{validationType}</InlineCode>
    </StackItem>
    {Object.entries(validationParameters).map(([parameter, value]) => (
      <StackItem key={parameter}>
        <InlineCode>
          {parameter}
          {words("catalog.attributes.nameValueSeparator")}
          {typeof value === "object" ? JSON.stringify(value) : String(value)}
        </InlineCode>
      </StackItem>
    ))}
  </Stack>
);
