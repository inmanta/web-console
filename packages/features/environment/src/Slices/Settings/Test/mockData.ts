import { Token } from "@inmanta/web-console-core/Domain";

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Creates a registered token: active, created by admin for the API, without expiry, unless the
 * overrides say otherwise.
 *
 * @param {Partial<Token>} overrides - The fields that differ from the default token.
 * @returns {Token} The registered token.
 */
export const createRegisteredToken = (overrides: Partial<Token> = {}): Token => ({
  jti: "11111111-1111-1111-1111-111111111111",
  created_by: "admin",
  client_types: ["api"],
  environment: null,
  issued_at: "2026-07-04T10:00:00+00:00",
  expires_at: null,
  revoked_at: null,
  last_used: null,
  ...overrides,
});

/**
 * Creates the given number of registered tokens, with the jtis token-1, token-2 and so on.
 *
 * @param {number} count - The number of tokens.
 * @param {Partial<Token>} [overrides] - Fields every token gets, like a revocation date.
 * @returns {Token[]} The tokens.
 */
export const createRegisteredTokens = (count: number, overrides: Partial<Token> = {}): Token[] =>
  Array.from({ length: count }, (_value, index) =>
    createRegisteredToken({ jti: `token-${index + 1}`, ...overrides })
  );

/**
 * Gets an ISO timestamp the given number of days from now; negative days are in the past.
 *
 * @param {number} days - The number of days from now.
 * @returns {string} The ISO timestamp.
 */
export const getTimestampInDays = (days: number): string =>
  new Date(Date.now() + days * DAY_MS).toISOString();

/**
 * Creates a JWT shaped token whose payload holds the given claims, like the tokens the server
 * creates. The header and signature are placeholders.
 *
 * @param {Record<string, unknown>} claims - The claims of the payload.
 * @returns {string} The token.
 */
export const createJwt = (claims: Record<string, unknown>): string => {
  const payload = window
    .btoa(JSON.stringify(claims))
    .replace(/=+$/, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");

  return `header.${payload}.signature`;
};
