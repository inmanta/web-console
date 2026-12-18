import { useState } from "react";
import { Token } from "@inmanta/web-console-core/Domain";
import { getTokensOnPage, getTokenTableLastPage } from "./helpers";
import { TOKEN_TABLE_DEFAULT_PAGE_SIZE, TokenTablePage } from "./types";

/**
 * Keeps the page and page size of a token table. When the page no longer exists, like after
 * revoking the last token on it, the table moves to the last page.
 *
 * @param {Token[]} tokens - All tokens of the table.
 * @returns {TokenTablePage} The tokens on the shown page and the paging for its pagination.
 */
export const useTokenTablePage = (tokens: Token[]): TokenTablePage => {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(TOKEN_TABLE_DEFAULT_PAGE_SIZE);
  const lastPage = getTokenTableLastPage(tokens.length, pageSize);

  if (page > lastPage) {
    setPage(lastPage);
  }

  return {
    tokensOnPage: getTokensOnPage(tokens, page, pageSize),
    paging: { tokenCount: tokens.length, page, pageSize, setPage, setPageSize },
  };
};
