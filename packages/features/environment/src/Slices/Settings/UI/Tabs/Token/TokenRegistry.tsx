import React from "react";
import {
  Badge,
  Card,
  CardBody,
  CardHeader,
  CardTitle,
  Flex,
  FlexItem,
} from "@patternfly/react-core";
import { BanIcon, CheckIcon } from "@patternfly/react-icons";
import { words } from "@inmanta/web-console-core";
import { useGetTokens } from "@inmanta/web-console-core/Queries/Slices/Environment";
import { IconBadge } from "@inmanta/web-console-feature-environment/Components/IconBadge";
import { EmptyView } from "@inmanta/web-console-ui/Components/EmptyView";
import { ErrorView } from "@inmanta/web-console-ui/Components/ErrorView";
import { LoadingView } from "@inmanta/web-console-ui/Components/LoadingView";
import { ActiveTokenTable } from "./ActiveTokenTable";
import { InactiveTokenTable } from "./InactiveTokenTable";
import { TokenTablePagination } from "./TokenTablePagination";
import { getTokensNewestFirst, getTokenStatus } from "./helpers";
import { useTokenTablePage } from "./useTokenTablePage";

interface Props {
  /** The jti of the token created on this tab, which the active tokens table labels as New. */
  createdTokenJti?: string;
}

/**
 * The token registry of the Tokens tab: an Active tokens card with the tokens that can be revoked,
 * and an Inactive tokens card with the revoked and expired tokens. Both tables list the most
 * recently issued tokens first, with their pagination in the card header. Both cards share the
 * loading and error state of one request.
 *
 * @props {Props} props - The props of the component.
 *  @prop {string} [createdTokenJti] - The jti of the token created on this tab, which the active
 *   tokens table labels as New.
 * @returns {React.FC<Props>} The Active tokens and Inactive tokens cards.
 */
export const TokenRegistry: React.FC<Props> = ({ createdTokenJti }) => {
  const { data, isSuccess, isError, error, refetch } = useGetTokens().useOneTime();

  const nowMs = Date.now();
  const tokens = getTokensNewestFirst(data ?? []);
  const activeTokens = tokens.filter((token) => getTokenStatus(token, nowMs) === "active");
  const inactiveTokens = tokens.filter((token) => getTokenStatus(token, nowMs) !== "active");
  const activeTokenPage = useTokenTablePage(activeTokens);
  const inactiveTokenPage = useTokenTablePage(inactiveTokens);

  const renderQueryState = (ariaLabelPrefix: string): React.ReactNode => {
    if (isError) {
      return (
        <ErrorView
          title={words("error")}
          message={words("error.general")(error.message)}
          ariaLabel={`${ariaLabelPrefix}-Failed`}
          retry={refetch}
        />
      );
    }

    return <LoadingView ariaLabel={`${ariaLabelPrefix}-Loading`} />;
  };

  const renderTitle = (
    icon: React.ReactNode,
    title: string,
    tokenCount: number
  ): React.ReactNode => (
    <Flex component="span" gap={{ default: "gapSm" }} alignItems={{ default: "alignItemsCenter" }}>
      {icon}
      <FlexItem component="span">{title}</FlexItem>
      {isSuccess && <Badge isRead>{tokenCount}</Badge>}
    </Flex>
  );

  return (
    <>
      <Card
        id="settings-active-tokens"
        component="section"
        aria-labelledby="settings-active-tokens-title"
      >
        <CardHeader
          actions={
            isSuccess && activeTokens.length > 0
              ? {
                  hasNoOffset: true,
                  actions: (
                    <TokenTablePagination {...activeTokenPage.paging} tableName="active-tokens" />
                  ),
                }
              : undefined
          }
        >
          <CardTitle component="h2" subtitle={words("settings.tabs.token.active.description")}>
            {renderTitle(
              <IconBadge as="span" $tone="success">
                <CheckIcon />
              </IconBadge>,
              words("settings.tabs.token.active.title"),
              activeTokens.length
            )}
          </CardTitle>
        </CardHeader>
        {!isSuccess && renderQueryState("ActiveTokens")}
        {isSuccess && activeTokens.length === 0 && (
          <EmptyView
            message={words("settings.tabs.token.active.empty")}
            aria-label="ActiveTokens-Empty"
          />
        )}
        {isSuccess && activeTokens.length > 0 && (
          <CardBody>
            <ActiveTokenTable
              tokens={activeTokenPage.tokensOnPage}
              createdTokenJti={createdTokenJti}
            />
          </CardBody>
        )}
      </Card>
      <Card
        id="settings-inactive-tokens"
        component="section"
        aria-labelledby="settings-inactive-tokens-title"
      >
        <CardHeader
          actions={
            isSuccess && inactiveTokens.length > 0
              ? {
                  hasNoOffset: true,
                  actions: (
                    <TokenTablePagination
                      {...inactiveTokenPage.paging}
                      tableName="inactive-tokens"
                    />
                  ),
                }
              : undefined
          }
        >
          <CardTitle component="h2" subtitle={words("settings.tabs.token.inactive.description")}>
            {renderTitle(
              <IconBadge as="span" $tone="neutral">
                <BanIcon />
              </IconBadge>,
              words("settings.tabs.token.inactive.title"),
              inactiveTokens.length
            )}
          </CardTitle>
        </CardHeader>
        {!isSuccess && renderQueryState("InactiveTokens")}
        {isSuccess && inactiveTokens.length === 0 && (
          <EmptyView
            message={words("settings.tabs.token.inactive.empty")}
            aria-label="InactiveTokens-Empty"
          />
        )}
        {isSuccess && inactiveTokens.length > 0 && (
          <CardBody>
            <InactiveTokenTable tokens={inactiveTokenPage.tokensOnPage} />
          </CardBody>
        )}
      </Card>
    </>
  );
};
