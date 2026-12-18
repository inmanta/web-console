/**
 * The status of a registered token. A revoked token stays revoked after its expiry, so revoked
 * wins over expired.
 */
export type TokenStatus = "active" | "revoked" | "expired";

/**
 * How long before its expiry an active token counts as expiring soon: 3 days.
 */
export const EXPIRING_SOON_PERIOD_MS = 3 * 24 * 60 * 60 * 1000;

/**
 * How many leading characters of a jti identify a token in the table and the revoke dialog.
 */
export const SHORT_JTI_LENGTH = 8;

/**
 * How many tokens a page of the Active tokens and Inactive tokens tables shows.
 */
export const TOKEN_TABLE_PAGE_SIZE = 10;
