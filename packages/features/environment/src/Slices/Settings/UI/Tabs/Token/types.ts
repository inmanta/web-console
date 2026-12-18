import { Token } from "@inmanta/web-console-core/Domain";
import { PaginationPageSizes } from "@inmanta/web-console-core/Domain/PageSize";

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
 * How many tokens a page of the Active tokens and Inactive tokens tables shows until the user
 * picks another page size: the smallest size the page-size picker offers.
 */
export const TOKEN_TABLE_DEFAULT_PAGE_SIZE = PaginationPageSizes[0].value;

/**
 * The page a token table shows and the setters of its pagination.
 */
export interface TokenTablePaging {
  /** The number of tokens in the table. */
  tokenCount: number;

  /** The page the table shows, counted from 1. */
  page: number;

  /** The number of tokens per page. */
  pageSize: number;

  /** Called with the page number the user moves to. */
  setPage: (page: number) => void;

  /** Called with the page size the user picks. */
  setPageSize: (pageSize: number) => void;
}

export interface TokenTablePage {
  /** The tokens on the page the table shows. */
  tokensOnPage: Token[];

  /** The page and page size, for the pagination under the table. */
  paging: TokenTablePaging;
}

/**
 * The highest a token table grows before its rows scroll inside the card. It cuts a row in half
 * in both tables, so it is clear the table scrolls.
 */
export const TOKEN_TABLE_MAX_HEIGHT = "24.5rem";
