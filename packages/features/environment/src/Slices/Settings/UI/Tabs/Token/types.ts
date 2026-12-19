/**
 * The status of a registered token.
 */
export type TokenStatus = "active" | "revoked" | "expired";

/**
 * How long before its expiry an active token counts as expiring soon.
 */
export const EXPIRING_SOON_PERIOD_MS = 3 * 24 * 60 * 60 * 1000;

/**
 * How many leading characters of a jti identify a token in the table and the revoke dialog.
 */
export const SHORT_JTI_LENGTH = 8;
