import React from "react";
import { Stack } from "@patternfly/react-core";
import { CreateTokenCard } from "./CreateTokenCard";
import { RegisteredTokensCard } from "./RegisteredTokensCard";

/**
 * The Tokens tab of the Settings page: the Create a token card above the Registered tokens card.
 *
 * @returns {React.FC} The Tokens tab.
 */
export const Tab: React.FC = () => (
  <Stack hasGutter>
    <CreateTokenCard />
    <RegisteredTokensCard />
  </Stack>
);
