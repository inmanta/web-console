import qs from "qs";
import { CompileStatus, DateRange } from "@inmanta/web-console-core";
import { Filter } from "@inmanta/web-console-core/Domain/compileReportFilter";
import { urlEncodeParams } from "@inmanta/web-console-core/Queries/Helpers";
import { CompileReportsParams } from "./useGetCompileReports";

export function getUrl(params: CompileReportsParams): string {
  const { pageSize, sort, filter, currentPage } = urlEncodeParams<CompileReportsParams>(params);

  const serializedFilters =
    filter && Object.keys(filter).length > 0
      ? `&${qs.stringify(
          { filter: filterToParam(filter) },
          { allowDots: true, arrayFormat: "repeat" }
        )}`
      : "";
  const filterParam = serializedFilters.length > 1 ? serializedFilters : "";
  const sortParam = sort ? `&sort=${sort.name}.${sort.order}` : "";

  return `/api/v2/compilereport?limit=${pageSize.value}${sortParam}${filterParam}${
    currentPage.value ? `&${currentPage.value}` : ""
  }`;
}

const filterToParam = (filter: Filter) => {
  if (typeof filter === "undefined") {
    return {};
  }

  const { status, requested } = filter;
  const statusFilter = translateStatusFilter(status);

  return {
    ...statusFilter,
    requested: requested?.map(DateRange.serializeDateRangeForApi),
  };
};

function translateStatusFilter(status?: CompileStatus) {
  if (!status) {
    return {};
  }

  switch (status) {
    case CompileStatus.success:
      return { success: true };
    case CompileStatus.failed:
      return { success: false };
    case CompileStatus.inprogress:
      return { started: true, completed: false };
    case CompileStatus.queued:
      return { started: false };
  }
}
