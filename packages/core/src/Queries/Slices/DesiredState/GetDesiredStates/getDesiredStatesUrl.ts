import qs from "qs";
import { RangeOperator } from "@inmanta/web-console-core";
import { urlEncodeParams } from "@inmanta/web-console-core/Queries/Helpers";
import dayjs from "@inmanta/web-console-core/dayjs";
import { GetDesiredStatesParams } from "./useGetDesiredStates";

/**
 * Constructs the URL for fetching desired states based on the provided query parameters.
 *
 * @param params - The query parameters for fetching desired states.
 * @param timezone - The timezone to use for date conversions (default: guessed timezone).
 * @returns The constructed URL for fetching desired states.
 */
export function getDesiredStatesUrl(
  params: GetDesiredStatesParams,
  timezone = dayjs.tz.guess()
): string {
  const { filter, pageSize, currentPage } = urlEncodeParams<GetDesiredStatesParams>(params);

  const defaultFilter = {};
  const filterWithDefaults =
    filter && filter.status && filter.status?.length > 0 ? filter : { ...filter, ...defaultFilter };
  const filterParam =
    filterWithDefaults && Object.keys(filterWithDefaults).length > 0
      ? `&${qs.stringify(
          {
            filter: {
              status: filterWithDefaults.status,
              date: filterWithDefaults.date?.map(
                (timestampWithOperator) =>
                  `${RangeOperator.serializeOperator(timestampWithOperator.operator)}:${dayjs(
                    timestampWithOperator.date
                  )
                    .tz(timezone)
                    .utc()
                    .format("YYYY-MM-DD+HH:mm:ss")}`
              ),
              version: filterWithDefaults.version?.map(
                ({ value, operator }) => `${RangeOperator.serializeOperator(operator)}:${value}`
              ),
            },
          },
          { allowDots: true, arrayFormat: "repeat" }
        )}`
      : "";
  const sortParam = "&sort=version.desc";

  return `/api/v2/desiredstate?limit=${pageSize.value}${sortParam}${filterParam}${
    currentPage.value ? `&${currentPage.value}` : ""
  }`;
}
