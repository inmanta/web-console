import React, { useCallback, useMemo, useState } from "react";
import { Stack, StackItem } from "@patternfly/react-core";
import { hasAnySetValue, words } from "@inmanta/web-console-core";
import { usePaginatedTable } from "@inmanta/web-console-core/Common";
import { Filter, SortKey } from "@inmanta/web-console-core/Domain/ParameterFilter";
import { useGetParameters } from "@inmanta/web-console-core/Queries/Slices/Parameters";
import { EmptyView } from "@inmanta/web-console-ui/Components/EmptyView";
import { ErrorView } from "@inmanta/web-console-ui/Components/ErrorView";
import { FilterDrawer, countActiveFilters } from "@inmanta/web-console-ui/Components/FilterDrawer";
import { LoadingView } from "@inmanta/web-console-ui/Components/LoadingView";
import { PageContainer } from "@inmanta/web-console-ui/Components/PageContainer";
import { PaginationWidget } from "@inmanta/web-console-ui/Components/PaginationWidget";
import { ConnectedFilterWidget } from "./FilterWidget";
import { ParametersTable } from "./ParametersTable";
import { ParametersTableControls } from "./ParametersTableControls";
import { createParametersTablePresenter } from "./ParametersTablePresenter";

/**
 * Page component for the Parameters View
 *
 * @returns {React.FC} A React component that displays a list of parameters
 */
export const Page: React.FC = () => {
  const tablePresenter = useMemo(() => createParametersTablePresenter(), []);
  const [isDrawerExpanded, setIsDrawerExpanded] = useState(false);
  const { currentPage, setCurrentPage, pageSize, setPageSize, sort, setSort, filter, setFilter } =
    usePaginatedTable<Filter, SortKey>({
      route: "Parameters",
      defaultSort: { name: "name", order: "asc" },
      filterKeys: { updated: "DateRange" },
    });

  const activeFilterCount = useMemo(() => countActiveFilters(filter), [filter]);
  const onResetFilters = hasAnySetValue(filter) ? () => setFilter({}) : undefined;

  const onCloseFilterWidget = useCallback(() => {
    setIsDrawerExpanded(false);
  }, []);

  const { data, isError, error, isSuccess, refetch } = useGetParameters({
    filter,
    pageSize,
    sort,
    currentPage,
  }).useContinuous();

  if (isError) {
    return (
      <PageContainer pageTitle={words("parameters.title")}>
        <ErrorView message={error.message} ariaLabel="ParametersView-Error" retry={refetch} />
      </PageContainer>
    );
  }

  if (isSuccess) {
    return (
      <PageContainer
        pageTitle={words("parameters.title")}
        style={{ display: "flex", flexDirection: "column" }}
      >
        <ParametersTableControls
          paginationWidget={
            <PaginationWidget
              data={data}
              pageSize={pageSize}
              setPageSize={setPageSize}
              setCurrentPage={setCurrentPage}
            />
          }
          onToggleFilters={() => setIsDrawerExpanded((prev) => !prev)}
          isDrawerExpanded={isDrawerExpanded}
          activeFilterCount={activeFilterCount}
        />
        <FilterDrawer
          isExpanded={isDrawerExpanded}
          panelContent={<ConnectedFilterWidget onClose={onCloseFilterWidget} />}
        >
          {data.data.length <= 0 ? (
            <EmptyView
              message={words("parameters.empty.message")}
              aria-label="ParametersView-Empty"
              onResetFilters={onResetFilters}
            />
          ) : (
            <Stack hasGutter style={{ flex: "1 1 auto", minHeight: 0, height: "100%" }}>
              <StackItem isFilled style={{ minHeight: 0, height: "100%", overflow: "auto" }}>
                <ParametersTable
                  aria-label="ParametersView-Success"
                  rows={tablePresenter.createRows(data.data)}
                  tablePresenter={tablePresenter}
                  sort={sort}
                  setSort={setSort}
                />
              </StackItem>
            </Stack>
          )}
        </FilterDrawer>
      </PageContainer>
    );
  }

  return (
    <PageContainer pageTitle={words("parameters.title")}>
      <LoadingView ariaLabel="ParametersView-Loading" />
    </PageContainer>
  );
};
