import React from "react";
import { Content, Flex, FlexItem } from "@patternfly/react-core";
import { words } from "@inmanta/web-console-core";
import type { SuggestionValue } from "@inmanta/web-console-core";

interface Props {
  suggestion: SuggestionValue;
}

/**
 * The label of a suggested value on one line with the value the form stores for it.
 *
 * @props {Props} props - The component props
 *  @prop {SuggestionValue} suggestion - The suggested value
 *
 * @returns {React.FC<Props>} The label and the value
 */
export const LabeledSuggestion: React.FC<Props> = ({ suggestion }) => (
  <Flex
    component="span"
    display={{ default: "inlineFlex" }}
    alignItems={{ default: "alignItemsBaseline" }}
    columnGap={{ default: "columnGapXs" }}
    flexWrap={{ default: "nowrap" }}
  >
    <FlexItem component="span">{suggestion.label}</FlexItem>{" "}
    <Content component="small">
      {words("catalog.attributes.suggestedValues.storedValue")(suggestion.value)}
    </Content>
  </Flex>
);
