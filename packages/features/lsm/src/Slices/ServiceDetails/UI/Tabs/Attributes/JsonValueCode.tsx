import React, { useId, useState } from "react";
import { CodeBlock, CodeBlockCode, ExpandableSectionToggle } from "@patternfly/react-core";
import { words } from "@inmanta/web-console-core";
import type { JsonValue } from "@inmanta/web-console-core/Language";
import { InlineCode } from "./InlineCode";
import {
  COLLAPSED_CODE_BLOCK_MAX_LENGTH,
  COLLAPSED_CODE_BLOCK_MAX_LINE_COUNT,
  INLINE_JSON_VALUE_MAX_LENGTH,
} from "./types";

interface Props {
  name: string;
  value: JsonValue;
}

/**
 * A value of the model as JSON, inline when it is short and in a code block when it is long. A code
 * block with many lines or characters starts collapsed. A long text shows without quotes, so its
 * line breaks are kept.
 *
 * @props {Props} props - The component props
 *  @prop {string} name - What the value belongs to, which names the toggle of a collapsed code block
 *  @prop {JsonValue} value - The value as the API sends it
 *
 * @returns {React.FC<Props>} The value
 */
export const JsonValueCode: React.FC<Props> = ({ name, value }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const contentId = useId();
  const toggleId = useId();
  const inlineValue = JSON.stringify(value);
  const isMultiline = typeof value === "string" && value.includes("\n");

  if (inlineValue.length <= INLINE_JSON_VALUE_MAX_LENGTH && !isMultiline) {
    return <InlineCode>{inlineValue}</InlineCode>;
  }

  const code = typeof value === "string" ? value : JSON.stringify(value, null, 2);
  const collapsedCode = code
    .split("\n")
    .slice(0, COLLAPSED_CODE_BLOCK_MAX_LINE_COUNT)
    .join("\n")
    .slice(0, COLLAPSED_CODE_BLOCK_MAX_LENGTH);

  return (
    <CodeBlock>
      <CodeBlockCode id={contentId}>{isExpanded ? code : collapsedCode}</CodeBlockCode>
      {collapsedCode !== code && (
        <ExpandableSectionToggle
          isExpanded={isExpanded}
          onToggle={setIsExpanded}
          contentId={contentId}
          toggleId={toggleId}
          direction="up"
          toggleAriaLabel={words(
            isExpanded ? "catalog.attributes.showLessOf" : "catalog.attributes.showMoreOf"
          )(name)}
        >
          {isExpanded ? words("showLess") : words("showMore")}
        </ExpandableSectionToggle>
      )}
    </CodeBlock>
  );
};
