import React from "react";
import {
  DescriptionListDescription,
  DescriptionListGroup,
  DescriptionListTerm,
  DescriptionListTermHelpText,
  DescriptionListTermHelpTextButton,
  Popover,
} from "@patternfly/react-core";

interface Props {
  term: string;
  help?: React.ReactNode;
  children: React.ReactNode;
}

/**
 * One row of a description list. With help, the term is a button that opens the help in a popover.
 *
 * @props {Props} props - The component props
 *  @prop {string} term - The term, also the title of the popover
 *  @prop {React.ReactNode} [help] - The explanation of the term
 *  @prop {React.ReactNode} children - The description next to the term
 *
 * @returns {React.FC<Props>} The row
 */
export const DescriptionListField: React.FC<Props> = ({ term, help, children }) => (
  <DescriptionListGroup>
    {help ? (
      <DescriptionListTermHelpText>
        <Popover headerContent={term} headerComponent="h3" bodyContent={help}>
          <DescriptionListTermHelpTextButton>{term}</DescriptionListTermHelpTextButton>
        </Popover>
      </DescriptionListTermHelpText>
    ) : (
      <DescriptionListTerm>{term}</DescriptionListTerm>
    )}
    <DescriptionListDescription>{children}</DescriptionListDescription>
  </DescriptionListGroup>
);
