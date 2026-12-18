import React, { useState } from "react";
import { Stack } from "@patternfly/react-core";
import { CreateTokenCard } from "./CreateTokenCard";
import { TokenRegistry } from "./TokenRegistry";
import { getTokenJti } from "./helpers";

/**
 * The Tokens tab of the Settings page: the Create a token card above the Active tokens and
 * Inactive tokens cards. The Active tokens card labels the token created last as New.
 *
 * @returns {React.FC} The Tokens tab.
 */
export const Tab: React.FC = () => {
  const [createdTokenJti, setCreatedTokenJti] = useState<string | undefined>(undefined);

  return (
    <Stack hasGutter>
      <CreateTokenCard onTokenCreated={(token) => setCreatedTokenJti(getTokenJti(token))} />
      <TokenRegistry createdTokenJti={createdTokenJti} />
    </Stack>
  );
};
