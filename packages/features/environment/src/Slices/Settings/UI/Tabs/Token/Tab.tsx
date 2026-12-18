import React, { useState } from "react";
import { Stack } from "@patternfly/react-core";
import { CreateTokenCard } from "./CreateTokenCard";
import { TokenRegistry } from "./TokenRegistry";
import { getTokenJti } from "./helpers";

/**
 * The Tokens tab of the Settings page: the Create a token card above the Active tokens and
 * Inactive tokens cards. The Active tokens card highlights the token created last.
 *
 * @returns {React.FC} The Tokens tab.
 */
export const Tab: React.FC = () => {
  // undefined until a token with a readable jti is created on this tab.
  const [createdTokenJti, setCreatedTokenJti] = useState<string | undefined>(undefined);

  return (
    <Stack hasGutter>
      <CreateTokenCard onTokenCreated={(token) => setCreatedTokenJti(getTokenJti(token))} />
      <TokenRegistry createdTokenJti={createdTokenJti} />
    </Stack>
  );
};
