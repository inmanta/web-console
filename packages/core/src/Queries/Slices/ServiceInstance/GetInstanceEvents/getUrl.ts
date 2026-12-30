import qs from "qs";
import { DateRange } from "@inmanta/web-console-core";
import { urlEncodeParams } from "@inmanta/web-console-core/Queries/Helpers";
import { Filter, GetInstanceEventParams } from "./useGetInstanceEvents";

/**
 * Constructs a URL for fetching events for a specific service instance.
 *
 * @param {GetInstanceEventParams} params - Parameters for the request including service name, instance ID, filters, sorting, and pagination
 * @returns {string} The formatted URL for the API request
 */
export function getUrl(params: GetInstanceEventParams): string {
  const { serviceName, id, filter, sort, pageSize, currentPage } =
    urlEncodeParams<GetInstanceEventParams>(params);

  const filterParam =
    filter && Object.keys(filter).length > 0
      ? `&${qs.stringify(
          { filter: filterToParam(filter) },
          { allowDots: true, arrayFormat: "repeat" }
        )}`
      : "";
  const sortParam = sort ? `&sort=${sort.name}.${sort.order}` : "";

  return `/lsm/v1/service_inventory/${serviceName}/${id}/events?limit=${
    pageSize.value
  }${sortParam}${filterParam}${currentPage.value ? `&${currentPage.value}` : ""}`;
}

/**
 * Converts a Filter object to URL parameters for the API request.
 *
 * @param {Filter} filter - The filter object containing various filtering criteria
 * @returns {object} An object with filter parameters formatted for the API
 */
const filterToParam = (filter: Filter) => {
  if (typeof filter === "undefined") {
    return {};
  }

  const { source, destination, version, event_type, timestamp } = filter;

  return {
    source,
    destination,
    version,
    event_type,
    timestamp: timestamp?.map(DateRange.serializeDateRangeForApi),
  };
};
