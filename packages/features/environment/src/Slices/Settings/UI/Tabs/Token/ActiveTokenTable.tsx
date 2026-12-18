import React, { useContext, useState } from "react";
import {
  Button,
  DescriptionList,
  DescriptionListDescription,
  DescriptionListGroup,
  DescriptionListTerm,
  Flex,
  HelperText,
  HelperTextItem,
  Label,
} from "@patternfly/react-core";
import { Table, Tbody, Td, Th, Thead, Tr } from "@patternfly/react-table";
import { words } from "@inmanta/web-console-core";
import { useAppAlert } from "@inmanta/web-console-core/Dependency/AppAlertContext";
import { ModalContext } from "@inmanta/web-console-core/Dependency/ModalContext";
import { Token } from "@inmanta/web-console-core/Domain";
import { useRevokeToken } from "@inmanta/web-console-core/Queries/Slices/Environment";
import { DateWithTooltip } from "@inmanta/web-console-ui/Components/DateWithTooltip";
import { TokenTablePagination } from "./TokenTablePagination";
import {
  formatClientTypes,
  getShortJti,
  getTokensOnPage,
  getTokenTableLastPage,
  isTokenExpiringSoon,
} from "./helpers";
import { TOKEN_TABLE_PAGE_SIZE } from "./types";

interface Props {
  /** The active tokens, which are neither revoked nor expired. */
  tokens: Token[];

  /** The jti of the token created on this tab, whose row gets a New label. */
  createdTokenJti?: string;
}

/**
 * Lists the active tokens, and revokes a token after a confirmation dialog. The expiry of a token
 * that expires soon is shown as a warning. With more than {@link TOKEN_TABLE_PAGE_SIZE} tokens the
 * table is paged, and when its page no longer exists, like after revoking the last token on it,
 * it shows the last page.
 *
 * @props {Props} props - The props of the component.
 *  @prop {Token[]} tokens - The active tokens to list.
 *  @prop {string} [createdTokenJti] - The jti of the token created on this tab, whose row gets a
 *   New label.
 * @returns {React.FC<Props>} The active tokens table.
 */
export const ActiveTokenTable: React.FC<Props> = ({ tokens, createdTokenJti }) => {
  const { triggerModal, closeModal } = useContext(ModalContext);
  const { notifyError } = useAppAlert();
  const revoke = useRevokeToken({
    onError: (error) => notifyError({ title: words("error"), message: error.message }),
  });
  const nowMs = Date.now();
  const [page, setPage] = useState(1);
  const shownPage = Math.min(page, getTokenTableLastPage(tokens.length));

  const confirmRevoke = (token: Token) => {
    triggerModal({
      title: words("settings.tabs.token.revoke.title"),
      iconVariant: "danger",
      description: words("settings.tabs.token.revoke.description"),
      content: (
        <DescriptionList isHorizontal isCompact>
          <DescriptionListGroup>
            <DescriptionListTerm>{words("settings.tabs.token.column.token")}</DescriptionListTerm>
            <DescriptionListDescription>
              <code>{getShortJti(token.jti)}</code>
            </DescriptionListDescription>
          </DescriptionListGroup>
          <DescriptionListGroup>
            <DescriptionListTerm>
              {words("settings.tabs.token.column.clientTypes")}
            </DescriptionListTerm>
            <DescriptionListDescription>
              {formatClientTypes(token.client_types)}
            </DescriptionListDescription>
          </DescriptionListGroup>
          <DescriptionListGroup>
            <DescriptionListTerm>
              {words("settings.tabs.token.column.createdBy")}
            </DescriptionListTerm>
            <DescriptionListDescription>
              {token.created_by ?? words("settings.tabs.token.noValue")}
            </DescriptionListDescription>
          </DescriptionListGroup>
        </DescriptionList>
      ),
      actions: [
        <Button
          key="confirm"
          variant="danger"
          aria-label="confirm-revoke"
          onClick={() => {
            revoke.mutate(token.jti);
            closeModal();
          }}
        >
          {words("settings.tabs.token.revoke.confirm")}
        </Button>,
        <Button key="cancel" variant="link" onClick={closeModal}>
          {words("cancel")}
        </Button>,
      ],
    });
  };

  const renderExpiry = (token: Token): React.ReactNode => {
    if (token.expires_at === null) {
      return words("settings.tabs.token.expiry.never");
    }

    if (isTokenExpiringSoon(token, nowMs)) {
      return (
        <HelperText>
          <HelperTextItem
            variant="warning"
            screenReaderText={words("settings.tabs.token.expiringSoon")}
          >
            <DateWithTooltip timestamp={token.expires_at} />
          </HelperTextItem>
        </HelperText>
      );
    }

    return <DateWithTooltip timestamp={token.expires_at} />;
  };

  return (
    <>
      <Table aria-label="active-tokens-table" variant="compact">
        <Thead>
          <Tr>
            <Th>{words("settings.tabs.token.column.token")}</Th>
            <Th>{words("settings.tabs.token.column.createdBy")}</Th>
            <Th>{words("settings.tabs.token.column.clientTypes")}</Th>
            <Th>{words("settings.tabs.token.column.issuedAt")}</Th>
            <Th>{words("settings.tabs.token.column.lastUsed")}</Th>
            <Th>{words("settings.tabs.token.column.expiresAt")}</Th>
            <Th screenReaderText={words("common.emptyColumnHeader")} />
          </Tr>
        </Thead>
        <Tbody>
          {getTokensOnPage(tokens, shownPage).map((token) => (
            <Tr key={token.jti} aria-label={`token-row-${token.jti}`}>
              <Td>
                <Flex gap={{ default: "gapSm" }} alignItems={{ default: "alignItemsCenter" }}>
                  <code>{getShortJti(token.jti)}</code>
                  {token.jti === createdTokenJti && (
                    <Label isCompact color="blue">
                      {words("settings.tabs.token.createdTokenLabel")}
                    </Label>
                  )}
                </Flex>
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
              <Td>{renderExpiry(token)}</Td>
              <Td isActionCell>
                <Button
                  variant="secondary"
                  isDanger
                  aria-label={`revoke-${token.jti}`}
                  onClick={() => confirmRevoke(token)}
                >
                  {words("settings.tabs.token.revoke")}
                </Button>
              </Td>
            </Tr>
          ))}
        </Tbody>
      </Table>
      {tokens.length > TOKEN_TABLE_PAGE_SIZE && (
        <TokenTablePagination
          tokenCount={tokens.length}
          page={shownPage}
          setPage={setPage}
          tableName="active-tokens"
        />
      )}
    </>
  );
};
