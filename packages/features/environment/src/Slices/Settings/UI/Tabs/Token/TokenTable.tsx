import React, { useContext } from "react";
import {
  Button,
  Content,
  DescriptionList,
  DescriptionListDescription,
  DescriptionListGroup,
  DescriptionListTerm,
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
import { formatClientTypes, getShortJti, getTokenStatus, isTokenExpiringSoon } from "./helpers";
import { TokenStatus } from "./types";

interface Props {
  tokens: Token[];

  /** The jti of the token created on this tab, which is highlighted and announced to screen readers. */
  createdTokenJti?: string;
}

/**
 * Lists registered tokens with their status, and revokes a token after a confirmation dialog.
 * The expiry of an active token that expires soon is shown as a warning.
 *
 * @props {Props} props - The props of the component.
 *  @prop {Token[]} tokens - The registered tokens to list.
 *  @prop {string} [createdTokenJti] - The jti of the token created on this tab, which is highlighted.
 * @returns {React.FC<Props>} The token registry table.
 */
export const TokenTable: React.FC<Props> = ({ tokens, createdTokenJti }) => {
  const { triggerModal, closeModal } = useContext(ModalContext);
  const { notifyError } = useAppAlert();
  const revoke = useRevokeToken({
    onError: (error) => notifyError({ title: words("error"), message: error.message }),
  });
  const nowMs = Date.now();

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

  const renderStatus = (token: Token, status: TokenStatus): React.ReactNode => {
    switch (status) {
      case "active":
        return (
          <Label status="success" variant="outline">
            {words("settings.tabs.token.status.active")}
          </Label>
        );
      case "expired":
        return <Label variant="outline">{words("settings.tabs.token.status.expired")}</Label>;
      case "revoked":
        return (
          <>
            <Label status="danger" variant="outline">
              {words("settings.tabs.token.status.revoked")}
            </Label>
            {token.revoked_at !== null && (
              <Content component="small">
                <DateWithTooltip timestamp={token.revoked_at} />
              </Content>
            )}
          </>
        );
    }
  };

  const renderExpiry = (token: Token): React.ReactNode => {
    if (token.expires_at === null) {
      return words("settings.tabs.token.noValue");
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
    <Table aria-label="tokens-table" variant="compact">
      <Thead>
        <Tr>
          <Th>{words("settings.tabs.token.column.token")}</Th>
          <Th>{words("settings.tabs.token.column.createdBy")}</Th>
          <Th>{words("settings.tabs.token.column.clientTypes")}</Th>
          <Th>{words("settings.tabs.token.column.issuedAt")}</Th>
          <Th>{words("settings.tabs.token.column.expiresAt")}</Th>
          <Th>{words("settings.tabs.token.column.lastUsed")}</Th>
          <Th>{words("status")}</Th>
          <Th screenReaderText={words("common.emptyColumnHeader")} />
        </Tr>
      </Thead>
      <Tbody>
        {tokens.map((token) => {
          const status = getTokenStatus(token, nowMs);

          return (
            <Tr
              key={token.jti}
              aria-label={`token-row-${token.jti}`}
              isRowSelected={token.jti === createdTokenJti}
            >
              <Td>
                <code>{getShortJti(token.jti)}</code>
                {token.jti === createdTokenJti && (
                  <span className="pf-v6-screen-reader">
                    {words("settings.tabs.token.createdTokenHint")}
                  </span>
                )}
              </Td>
              <Td>{token.created_by ?? words("settings.tabs.token.noValue")}</Td>
              <Td>{formatClientTypes(token.client_types)}</Td>
              <Td>
                <DateWithTooltip timestamp={token.issued_at} />
              </Td>
              <Td>{renderExpiry(token)}</Td>
              <Td>
                {token.last_used !== null ? (
                  <DateWithTooltip timestamp={token.last_used} />
                ) : (
                  words("settings.tabs.token.noValue")
                )}
              </Td>
              <Td>{renderStatus(token, status)}</Td>
              <Td isActionCell>
                <Button
                  variant="secondary"
                  isDanger
                  isDisabled={status === "revoked"}
                  aria-label={`revoke-${token.jti}`}
                  onClick={() => confirmRevoke(token)}
                >
                  {words("settings.tabs.token.revoke")}
                </Button>
              </Td>
            </Tr>
          );
        })}
      </Tbody>
    </Table>
  );
};
