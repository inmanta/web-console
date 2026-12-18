import React from "react";
import { Pagination } from "@patternfly/react-core";
import { PaginationPageSizes } from "@inmanta/web-console-core/Domain/PageSize";
import { TokenTablePaging } from "./types";

interface Props extends TokenTablePaging {
  /** Identifies the pagination of this table, for its id and aria-label. */
  tableName: string;
}

/**
 * The compact pagination under a token table, with the console's usual page-size picker.
 *
 * @props {Props} props - The props of the component.
 *  @prop {number} tokenCount - The number of tokens in the table.
 *  @prop {number} page - The page the table shows, counted from 1.
 *  @prop {number} pageSize - The number of tokens per page.
 *  @prop {(page: number) => void} setPage - Called with the page number the user moves to.
 *  @prop {(pageSize: number) => void} setPageSize - Called with the page size the user picks.
 *  @prop {string} tableName - Identifies the pagination of this table, for its id and aria-label.
 * @returns {React.FC<Props>} The pagination of a token table.
 */
export const TokenTablePagination: React.FC<Props> = ({
  tokenCount,
  page,
  pageSize,
  setPage,
  setPageSize,
  tableName,
}) => (
  <Pagination
    itemCount={tokenCount}
    perPage={pageSize}
    perPageOptions={PaginationPageSizes}
    page={page}
    onSetPage={(_event, newPage) => setPage(newPage)}
    onPerPageSelect={(_event, newPageSize, newPage) => {
      setPageSize(newPageSize);
      setPage(newPage);
    }}
    titles={{ perPageSuffix: "", paginationAriaLabel: `${tableName}-Pagination` }}
    widgetId={`${tableName}-pagination`}
    variant="bottom"
    isCompact
  />
);
