import styled from "styled-components";

/**
 * A short piece of code on a grey background, for use within a line of text. It has the size of the
 * text around it, and long values wrap.
 */
export const InlineCode = styled.code`
  padding: 0.2em 0.4em;
  overflow-wrap: anywhere;
  background-color: var(--pf-t--global--background--color--secondary--default);
  border-radius: var(--pf-t--global--border--radius--tiny);
`;
