import React from "react";
import { Pagination } from "@patternfly/react-core";
import { TOKEN_TABLE_PAGE_SIZE } from "./types";

interface Props {
  /** The number of tokens in the table. */
  tokenCount: number;

  /** The page the table shows, counted from 1. */
  page: number;

  /** Called with the page number the user moves to. */
  setPage: (page: number) => void;

  /** Identifies the pagination of this table, for its id and aria-label. */
  tableName: string;
}

/**
 * The compact pagination under a token table. Its page size is fixed at
 * {@link TOKEN_TABLE_PAGE_SIZE}, so the menu of its range toggle offers only that size.
 *
 * @props {Props} props - The props of the component.
 *  @prop {number} tokenCount - The number of tokens in the table.
 *  @prop {number} page - The page the table shows, counted from 1.
 *  @prop {(page: number) => void} setPage - Called with the page number the user moves to.
 *  @prop {string} tableName - Identifies the pagination of this table, for its id and aria-label.
 * @returns {React.FC<Props>} The pagination of a token table.
 */
export const TokenTablePagination: React.FC<Props> = ({ tokenCount, page, setPage, tableName }) => (
  <Pagination
    itemCount={tokenCount}
    perPage={TOKEN_TABLE_PAGE_SIZE}
    perPageOptions={[{ title: `${TOKEN_TABLE_PAGE_SIZE}`, value: TOKEN_TABLE_PAGE_SIZE }]}
    page={page}
    onSetPage={(_event, newPage) => setPage(newPage)}
    titles={{ perPageSuffix: "", paginationAriaLabel: `${tableName}-Pagination` }}
    widgetId={`${tableName}-pagination`}
    variant="bottom"
    isCompact
  />
);
