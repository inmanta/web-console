import styled from "styled-components";

// Subtracts 350px: the height of the elements above the tabs plus a short margin.
export const TabContentWrapper = styled.div`
  max-height: calc(100vh - 350px);
  padding-top: var(--pf-t--global--spacer--action--horizontal--spacious);
  padding-right: var(--pf-t--global--spacer--md);
  overflow: auto;
`;
