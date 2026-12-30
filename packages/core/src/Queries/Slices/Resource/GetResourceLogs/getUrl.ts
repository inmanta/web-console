import qs from "qs";
import { DateRange } from "@inmanta/web-console-core";
import { urlEncodeParams } from "@inmanta/web-console-core/Queries/Helpers";
import { GetResourceLogsParams } from "./useGetResourceLogs";

/**
 * Constructs a URL for fetching resource logs with filtering, sorting, and pagination
 *
 * @param {GetResourceLogsParams} params - The query parameters
 * @returns {string} The constructed URL
 */
export function getUrl(params: GetResourceLogsParams): string {
  const { id, sort, filter, pageSize, currentPage } =
    urlEncodeParams<GetResourceLogsParams>(params);

  const filterParam =
    filter && Object.keys(filter).length > 0
      ? `&${qs.stringify(
          {
            filter: {
              minimal_log_level: filter.minimal_log_level,
              action: filter.action,
              message: filter.message,
              timestamp: filter.timestamp?.map(DateRange.serializeDateRangeForApi),
            },
          },
          { allowDots: true, arrayFormat: "repeat" }
        )}`
      : "";
  const sortParam = sort ? `&sort=${sort.name}.${sort.order}` : "";

  return `/api/v2/resource/${id}/logs?limit=${pageSize.value}${filterParam}${sortParam}${
    currentPage.value ? `&${currentPage.value}` : ""
  }`;
}
