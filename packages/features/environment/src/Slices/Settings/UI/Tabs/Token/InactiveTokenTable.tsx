import React from "react";
import { InnerScrollContainer, Table, Tbody, Td, Th, Thead, Tr } from "@patternfly/react-table";
import { words } from "@inmanta/web-console-core";
import { Token } from "@inmanta/web-console-core/Domain";
import { DateWithTooltip } from "@inmanta/web-console-ui/Components/DateWithTooltip";
import { TokenTablePagination } from "./TokenTablePagination";
import { formatClientTypes, getShortJti } from "./helpers";
import { TOKEN_TABLE_MAX_HEIGHT } from "./types";
import { useTokenTablePage } from "./useTokenTablePage";

interface Props {
  /** The inactive tokens, which are revoked or expired. */
  tokens: Token[];
}

/**
 * Lists the inactive tokens. The Expired column shows Revoked for a revoked token, even after its
 * expiry, and the expiry date for an expired token. The table is paged, and its rows scroll under
 * a sticky header once it reaches {@link TOKEN_TABLE_MAX_HEIGHT}.
 *
 * @props {Props} props - The props of the component.
 *  @prop {Token[]} tokens - The inactive tokens to list.
 * @returns {React.FC<Props>} The inactive tokens table.
 */
export const InactiveTokenTable: React.FC<Props> = ({ tokens }) => {
  const { tokensOnPage, paging } = useTokenTablePage(tokens);

  const renderExpired = (token: Token): React.ReactNode => {
    if (token.revoked_at !== null) {
      return words("settings.tabs.token.status.revoked");
    }

    if (token.expires_at === null) {
      return words("settings.tabs.token.noValue");
    }

    return <DateWithTooltip timestamp={token.expires_at} />;
  };

  return (
    <>
      <InnerScrollContainer style={{ maxHeight: TOKEN_TABLE_MAX_HEIGHT }}>
        <Table aria-label="inactive-tokens-table" variant="compact" isStickyHeader>
          <Thead>
            <Tr>
              <Th>{words("settings.tabs.token.column.token")}</Th>
              <Th>{words("settings.tabs.token.column.createdBy")}</Th>
              <Th>{words("settings.tabs.token.column.clientTypes")}</Th>
              <Th>{words("settings.tabs.token.column.issuedAt")}</Th>
              <Th>{words("settings.tabs.token.column.lastUsed")}</Th>
              <Th>{words("settings.tabs.token.column.expired")}</Th>
            </Tr>
          </Thead>
          <Tbody>
            {tokensOnPage.map((token) => (
              <Tr key={token.jti} aria-label={`token-row-${token.jti}`}>
                <Td>
                  <code>{getShortJti(token.jti)}</code>
                </Td>
                <Td>{token.created_by ?? words("settings.tabs.token.noValue")}</Td>
                <Td>{formatClientTypes(token.client_types)}</Td>
                <Td>
                  <DateWithTooltip timestamp={token.issued_at} />
                </Td>
                <Td>
                  {token.last_used !== null ? (
                    <DateWithTooltip timestamp={token.last_used} />
                  ) : (
                    words("settings.tabs.token.noValue")
                  )}
                </Td>
                <Td>{renderExpired(token)}</Td>
              </Tr>
            ))}
          </Tbody>
        </Table>
      </InnerScrollContainer>
      <TokenTablePagination {...paging} tableName="inactive-tokens" />
    </>
  );
};
