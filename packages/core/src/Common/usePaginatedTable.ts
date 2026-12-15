import { useEffect, useRef } from "react";
import { RouteKind, Sort } from "@inmanta/web-console-core";
import {
  useUrlStateWithCurrentPage,
  useUrlStateWithPageSize,
  useUrlStateWithFilter,
  useUrlStateWithSort,
} from "./UrlState";

interface UsePaginatedTableOptions<TFilter = undefined, TSort extends string = string> {
  route: RouteKind;
  defaultSort?: Sort.Type<TSort>;
  defaultFilter?: TFilter;
  filterKeys?: Record<string, "IntRange" | "DateRange" | "Boolean">;
}

/**
 * Reads the page, page size, filter and sort of a paginated table from the URL state. Writes
 * nothing to the URL until the consumer calls a setter.
 */
export function usePaginatedTable<TFilter = undefined, TSort extends string = string>({
  route,
  defaultSort,
  defaultFilter,
  filterKeys,
}: UsePaginatedTableOptions<TFilter, TSort>) {
  const [currentPage, setCurrentPage] = useUrlStateWithCurrentPage({ route });
  const [pageSize, setPageSize] = useUrlStateWithPageSize({ route });
  const [filter, setFilter] = useUrlStateWithFilter<TFilter>({
    route,
    keys: filterKeys,
    default: defaultFilter,
  });
  const [sort, setSort] = useUrlStateWithSort<TSort>({
    default: defaultSort ?? { name: "" as TSort, order: "asc" },
    route,
  });

  // Resets to page 1 when sort or filter changes, not on mount, so a page survives coming back
  // to it (e.g. the browser back button).
  const previous = useRef({ sort, filter });

  useEffect(() => {
    if (previous.current.sort !== sort || previous.current.filter !== filter) {
      previous.current = { sort, filter };
      setCurrentPage({ kind: "CurrentPage", value: "" });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sort, filter]);

  return {
    currentPage,
    setCurrentPage,
    pageSize,
    setPageSize,
    filter,
    setFilter,
    sort,
    setSort,
  };
}
