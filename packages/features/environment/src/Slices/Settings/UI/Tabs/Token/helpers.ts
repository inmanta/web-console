import { words } from "@inmanta/web-console-core";
import { isClientType, Token } from "@inmanta/web-console-core/Domain";
import { CustomDatePresenter } from "@inmanta/web-console-ui/Utils";
import { EXPIRING_SOON_PERIOD_MS, SHORT_JTI_LENGTH, TokenStatus } from "./types";

const datePresenter = new CustomDatePresenter();

/**
 * Gets the status of a registered token at the given moment: revoked when it has a revocation
 * date, even after its expiry; expired when its expiry is not in the future; active otherwise.
 *
 * @param {Token} token - The registered token.
 * @param {number} nowMs - The current moment, in milliseconds since the epoch.
 * @returns {TokenStatus} The status of the token.
 */
export const getTokenStatus = (token: Token, nowMs: number): TokenStatus => {
  if (token.revoked_at !== null) {
    return "revoked";
  }

  if (token.expires_at !== null && datePresenter.toUnixMs(token.expires_at) <= nowMs) {
    return "expired";
  }

  return "active";
};

/**
 * Whether a token is expiring soon: it is active and expires within
 * {@link EXPIRING_SOON_PERIOD_MS}.
 *
 * @param {Token} token - The registered token.
 * @param {number} nowMs - The current moment, in milliseconds since the epoch.
 * @returns {boolean} True when the token is expiring soon.
 */
export const isTokenExpiringSoon = (token: Token, nowMs: number): boolean =>
  getTokenStatus(token, nowMs) === "active" &&
  token.expires_at !== null &&
  datePresenter.toUnixMs(token.expires_at) - nowMs < EXPIRING_SOON_PERIOD_MS;

/**
 * Gets the leading characters of a jti that identify the token in the table and the revoke dialog.
 *
 * @param {string} jti - The jti of the token.
 * @returns {string} The first {@link SHORT_JTI_LENGTH} characters of the jti.
 */
export const getShortJti = (jti: string): string => jti.slice(0, SHORT_JTI_LENGTH);

/**
 * Gets the tokens ordered from the most recently issued to the oldest, so a newly created token
 * is on the first page of its table.
 *
 * @param {Token[]} tokens - The registered tokens.
 * @returns {Token[]} A sorted copy of the tokens.
 */
export const getTokensNewestFirst = (tokens: Token[]): Token[] =>
  [...tokens].sort(
    (first, second) =>
      datePresenter.toUnixMs(second.issued_at) - datePresenter.toUnixMs(first.issued_at)
  );

/**
 * Gets the number of the last page of a token table. A table without tokens still has page 1.
 *
 * @param {number} tokenCount - The number of tokens in the table.
 * @param {number} pageSize - The number of tokens per page.
 * @returns {number} The last page number, counted from 1.
 */
export const getTokenTableLastPage = (tokenCount: number, pageSize: number): number =>
  Math.max(1, Math.ceil(tokenCount / pageSize));

/**
 * Gets the tokens a token table shows on the given page, pageSize at most.
 *
 * @param {Token[]} tokens - All tokens of the table.
 * @param {number} page - The page number, counted from 1.
 * @param {number} pageSize - The number of tokens per page.
 * @returns {Token[]} The tokens on that page.
 */
export const getTokensOnPage = (tokens: Token[], page: number, pageSize: number): Token[] =>
  tokens.slice((page - 1) * pageSize, page * pageSize);

/**
 * Gets the jti claim from the payload of a token created by the server. The token is a JWT, so its
 * payload is the base64url encoded JSON between the first and the second dot.
 *
 * @example getTokenJti("<header>.eyJqdGkiOiJhYmMifQ.<signature>") // "abc"
 *
 * @param {string} token - The created token.
 * @returns {string | undefined} The jti, or undefined when the token has no readable jti claim.
 */
export const getTokenJti = (token: string): string | undefined => {
  const payload = token.split(".")[1];

  if (payload === undefined) {
    return undefined;
  }

  try {
    const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
    const claims: unknown = JSON.parse(window.atob(base64));

    if (
      typeof claims === "object" &&
      claims !== null &&
      "jti" in claims &&
      typeof claims.jti === "string"
    ) {
      return claims.jti;
    }

    return undefined;
  } catch {
    return undefined;
  }
};

/**
 * Formats the client types of a registered token as a list of their labels. A client type without
 * a label, like agent on tokens created before it was dropped, is shown as it is.
 *
 * @param {string[]} clientTypes - The client types of the token.
 * @returns {string} The labels, joined by the list separator.
 */
export const formatClientTypes = (clientTypes: string[]): string =>
  clientTypes
    .map((clientType) =>
      isClientType(clientType) ? words(`settings.tabs.token.clientTypes.${clientType}`) : clientType
    )
    .join(words("settings.tabs.token.clientTypes.separator"));
