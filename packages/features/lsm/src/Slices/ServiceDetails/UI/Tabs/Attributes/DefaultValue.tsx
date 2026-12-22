import React from "react";
import { CodeBlock, CodeBlockCode } from "@patternfly/react-core";
import type { JsonValue } from "@inmanta/web-console-core/Language";
import { InlineCode } from "./InlineCode";
import { INLINE_DEFAULT_VALUE_MAX_LENGTH } from "./types";

interface Props {
  value: JsonValue;
}

/**
 * The default value of an attribute as JSON, inline when it is short and in a code block when it is
 * long. A long text shows without quotes, so its line breaks are kept.
 *
 * @props {Props} props - The component props
 *  @prop {JsonValue} value - The default value as the API sends it
 *
 * @returns {React.FC<Props>} The default value
 */
export const DefaultValue: React.FC<Props> = ({ value }) => {
  const inlineValue = JSON.stringify(value);
  const isMultiline = typeof value === "string" && value.includes("\n");

  if (inlineValue.length <= INLINE_DEFAULT_VALUE_MAX_LENGTH && !isMultiline) {
    return <InlineCode>{inlineValue}</InlineCode>;
  }

  return (
    <CodeBlock>
      <CodeBlockCode>
        {typeof value === "string" ? value : JSON.stringify(value, null, 2)}
      </CodeBlockCode>
    </CodeBlock>
  );
};
