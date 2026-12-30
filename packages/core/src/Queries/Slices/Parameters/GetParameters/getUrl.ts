import qs from "qs";
import { DateRange } from "@inmanta/web-console-core";
import { GetParametersParams } from "./useGetParameters";

/**
 * Constructs the URL for fetching parameters with the provided query parameters.
 *
 * @param {GetParametersParams} params - The parameters for the request
 *   @param {PageSize.PageSize} params.pageSize - The page size for pagination
 *   @param {Filter} params.filter - Optional filters for the parameters query
 *   @param {Sort.Sort} params.sort - Optional sorting criteria
 *   @param {CurrentPage} params.currentPage - The current page for pagination
 *
 * @returns {string} The constructed URL string for the API request
 */
export function getUrl({ pageSize, filter, sort, currentPage }: GetParametersParams): string {
  const filterParam =
    filter && Object.keys(filter).length > 0
      ? `&${qs.stringify(
          {
            filter: {
              name: filter.name,
              source: filter.source,
              updated: filter.updated?.map(DateRange.serializeDateRangeForApi),
            },
          },
          { allowDots: true, arrayFormat: "repeat" }
        )}`
      : "";
  const sortParam = sort ? `&sort=${sort.name}.${sort.order}` : "";

  return `/api/v2/parameters?limit=${pageSize.value}${sortParam}${filterParam}${
    currentPage.value ? `&${currentPage.value}` : ""
  }`;
}
