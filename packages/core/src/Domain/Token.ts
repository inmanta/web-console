export type ClientType = "api" | "agent" | "compiler";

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
