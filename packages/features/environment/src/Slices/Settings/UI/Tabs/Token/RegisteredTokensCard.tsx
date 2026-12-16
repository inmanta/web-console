import React from "react";
import { Card, CardHeader, CardTitle } from "@patternfly/react-core";
import { words } from "@inmanta/web-console-core";
import { TokenTable } from "./TokenTable";

/**
 * The Registered tokens card of the Tokens tab: the tokens created for the environment, which can
 * be revoked.
 *
 * @returns {React.FC} The Registered tokens card.
 */
export const RegisteredTokensCard: React.FC = () => (
  <Card
    id="settings-registered-tokens"
    component="section"
    aria-labelledby="settings-registered-tokens-title"
  >
    <CardHeader>
      <CardTitle component="h2" subtitle={words("settings.tabs.token.registered.description")}>
        {words("settings.tabs.token.registered.title")}
      </CardTitle>
    </CardHeader>
    <TokenTable />
  </Card>
);
