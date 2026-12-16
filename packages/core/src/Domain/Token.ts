/**
 * The client types a token can be created for.
 */
export type ClientType = "api" | "compiler";

/**
 * Whether a client type of a registered token is one a token can still be created for. Tokens
 * created before agent was dropped can still list it.
 *
 * @param {string} clientType - A client type of a registered token.
 * @returns {boolean} True when it is a {@link ClientType}.
 */
export const isClientType = (clientType: string): clientType is ClientType =>
  clientType === "api" || clientType === "compiler";

export interface TokenInfo {
  client_types: ClientType[];

  /**
   * The lifetime of the token in seconds. When not set, the server's signing configuration governs
   * the expiry.
   */
  expire?: number;
}

/**
 * A registered (revocable) token as returned by the token registry.
 */
export interface Token {
  jti: string;
  created_by: string | null;
  client_types: string[];
  environment: string | null;
  issued_at: string;
  expires_at: string | null;
  revoked_at: string | null;
  last_used: string | null;
}
