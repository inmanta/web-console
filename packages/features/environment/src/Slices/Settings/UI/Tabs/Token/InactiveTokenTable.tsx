import React, { useState } from "react";
import { Table, Tbody, Td, Th, Thead, Tr } from "@patternfly/react-table";
import { words } from "@inmanta/web-console-core";
import { Token } from "@inmanta/web-console-core/Domain";
import { DateWithTooltip } from "@inmanta/web-console-ui/Components/DateWithTooltip";
import { TokenTablePagination } from "./TokenTablePagination";
import { formatClientTypes, getShortJti, getTokensOnPage, getTokenTableLastPage } from "./helpers";
import { TOKEN_TABLE_PAGE_SIZE } from "./types";

interface Props {
  /** The inactive tokens, which are revoked or expired. */
  tokens: Token[];
}

/**
 * Lists the inactive tokens. The Expired column shows Revoked for a revoked token, even after its
 * expiry, and the expiry date for an expired token. With more than {@link TOKEN_TABLE_PAGE_SIZE}
 * tokens the table is paged, and when its page no longer exists it shows the last page.
 *
 * @props {Props} props - The props of the component.
 *  @prop {Token[]} tokens - The inactive tokens to list.
 * @returns {React.FC<Props>} The inactive tokens table.
 */
export const InactiveTokenTable: React.FC<Props> = ({ tokens }) => {
  const [page, setPage] = useState(1);
  const shownPage = Math.min(page, getTokenTableLastPage(tokens.length));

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
      <Table aria-label="inactive-tokens-table" variant="compact">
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
          {getTokensOnPage(tokens, shownPage).map((token) => (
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
      {tokens.length > TOKEN_TABLE_PAGE_SIZE && (
        <TokenTablePagination
          tokenCount={tokens.length}
          page={shownPage}
          setPage={setPage}
          tableName="inactive-tokens"
        />
      )}
    </>
  );
};
