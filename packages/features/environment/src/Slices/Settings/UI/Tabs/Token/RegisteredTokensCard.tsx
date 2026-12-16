import React, { useState } from "react";
import { Card, CardHeader, CardTitle, ToggleGroup, ToggleGroupItem } from "@patternfly/react-core";
import { words } from "@inmanta/web-console-core";
import { useGetTokens } from "@inmanta/web-console-core/Queries/Slices/Environment";
import { EmptyView } from "@inmanta/web-console-ui/Components/EmptyView";
import { ErrorView } from "@inmanta/web-console-ui/Components/ErrorView";
import { LoadingView } from "@inmanta/web-console-ui/Components/LoadingView";
import { TokenTable } from "./TokenTable";
import { getTokenStatus } from "./helpers";
import { TokenFilter } from "./types";

interface Props {
  /** The jti of the token created on this tab, which the table highlights. */
  createdTokenJti?: string;
}

/**
 * The Registered tokens card of the Tokens tab: the tokens created for the environment, which can
 * be revoked. A toggle in the header switches between the active tokens and all tokens, once
 * they are loaded.
 *
 * @props {Props} props - The props of the component.
 *  @prop {string} [createdTokenJti] - The jti of the token created on this tab, which the table
 *   highlights.
 * @returns {React.FC<Props>} The Registered tokens card.
 */
export const RegisteredTokensCard: React.FC<Props> = ({ createdTokenJti }) => {
  const [filter, setFilter] = useState<TokenFilter>("active");
  const { data, isSuccess, isError, error, refetch } = useGetTokens().useOneTime();

  const nowMs = Date.now();
  const allTokens = data ?? [];
  const activeTokens = allTokens.filter((token) => getTokenStatus(token, nowMs) === "active");
  const shownTokens = filter === "active" ? activeTokens : allTokens;

  const renderBody = (): React.ReactNode => {
    if (isError) {
      return (
        <ErrorView
          title={words("error")}
          message={words("error.general")(error.message)}
          ariaLabel="RegisteredTokens-Failed"
          retry={refetch}
        />
      );
    }

    if (!isSuccess) {
      return <LoadingView ariaLabel="RegisteredTokens-Loading" />;
    }

    if (data.length === 0) {
      return (
        <EmptyView
          message={words("settings.tabs.token.empty")}
          aria-label="RegisteredTokens-Empty"
        />
      );
    }

    if (shownTokens.length === 0) {
      return (
        <EmptyView
          message={words("settings.tabs.token.emptyActive")}
          aria-label="RegisteredTokens-EmptyActive"
        />
      );
    }

    return <TokenTable tokens={shownTokens} createdTokenJti={createdTokenJti} />;
  };

  return (
    <Card
      id="settings-registered-tokens"
      component="section"
      aria-labelledby="settings-registered-tokens-title"
    >
      <CardHeader
        actions={{
          actions: (
            <ToggleGroup
              aria-label={words("settings.tabs.token.filter")}
              areAllGroupsDisabled={!isSuccess}
            >
              <ToggleGroupItem
                text={words("settings.tabs.token.filter.active")(activeTokens.length)}
                isSelected={filter === "active"}
                onChange={() => setFilter("active")}
              />
              <ToggleGroupItem
                text={words("settings.tabs.token.filter.all")(allTokens.length)}
                isSelected={filter === "all"}
                onChange={() => setFilter("all")}
              />
            </ToggleGroup>
          ),
          hasNoOffset: true,
        }}
      >
        <CardTitle component="h2" subtitle={words("settings.tabs.token.registered.description")}>
          {words("settings.tabs.token.registered.title")}
        </CardTitle>
      </CardHeader>
      {renderBody()}
    </Card>
  );
};
