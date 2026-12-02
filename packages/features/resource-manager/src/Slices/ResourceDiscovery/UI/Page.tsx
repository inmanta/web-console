import React, { useCallback, useMemo, useState } from "react";
import { Stack, StackItem } from "@patternfly/react-core";
import { hasAnySetValue, words } from "@inmanta/web-console-core";
import { usePaginatedTable } from "@inmanta/web-console-core/Common";
import { DependencyContext } from "@inmanta/web-console-core/Dependency";
import { Filter, SortKey } from "@inmanta/web-console-core/Domain/DiscoveredResourceFilter";
import { useGetDiscoveredResources } from "@inmanta/web-console-core/Queries/Slices/DiscoveredResources";
import { EmptyView } from "@inmanta/web-console-ui/Components/EmptyView";
import { ErrorView } from "@inmanta/web-console-ui/Components/ErrorView";
import { FilterDrawer, countActiveFilters } from "@inmanta/web-console-ui/Components/FilterDrawer";
import { LoadingView } from "@inmanta/web-console-ui/Components/LoadingView";
import { PageContainer } from "@inmanta/web-console-ui/Components/PageContainer";
import { PaginationWidget } from "@inmanta/web-console-ui/Components/PaginationWidget";
import { DiscoveredResourcesTable } from "./DiscoveredResourcesTable";
import { DiscoveredResourcesTableControls } from "./DiscoveredResourcesTableControls";
import { createDiscoveredResourcesTablePresenter } from "./DiscoveredResourcesTablePresenter";
import { DiscoveredResourcesFilterWidget } from "./FilterWidget";

/**
 * The Page component.
 *
 * This component is responsible of displaying the discovered resources.
 *
 * @returns {React.FC} A React Component displaying the discovered resources
 */
export const Page: React.FC = () => {
  const { orchestratorProvider } = React.useContext(DependencyContext);
  const tablePresenter = useMemo(() => createDiscoveredResourcesTablePresenter(), []);
  const [isDrawerExpanded, setIsDrawerExpanded] = useState(false);
  const { currentPage, setCurrentPage, pageSize, setPageSize, sort, setSort, filter, setFilter } =
    usePaginatedTable<Filter, SortKey>({
      route: "DiscoveredResources",
      defaultSort: { name: "discovered_resource_id", order: "asc" },
    });

  const activeFilterCount = useMemo(() => countActiveFilters(filter), [filter]);

  const onCloseFilterWidget = useCallback(() => setIsDrawerExpanded(false), []);

  const { data, isError, isSuccess, refetch, error } = useGetDiscoveredResources({
    sort,
    filter,
    pageSize,
    currentPage,
  }).useContinuous();

  const disabledDiscoveredResourcesView = !orchestratorProvider.isResourceDiscoveryEnabled();
  const onResetFilters =
    !disabledDiscoveredResourcesView && hasAnySetValue(filter) ? () => setFilter({}) : undefined;

  if (isError) {
    return (
      <PageContainer pageTitle={words("discovered_resources.title")}>
        <ErrorView
          message={error.message}
          ariaLabel="DiscoveredResourcesView-Error"
          retry={refetch}
        />
      </PageContainer>
    );
  }

  if (isSuccess) {
    return (
      <PageContainer
        pageTitle={words("discovered_resources.title")}
        stickyHeader={
          <DiscoveredResourcesTableControls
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
        }
        style={{ display: "flex", flexDirection: "column" }}
      >
        <FilterDrawer
          isExpanded={isDrawerExpanded}
          panelContent={<DiscoveredResourcesFilterWidget onClose={onCloseFilterWidget} />}
        >
          {disabledDiscoveredResourcesView || data.data.length <= 0 ? (
            <EmptyView
              message={
                disabledDiscoveredResourcesView
                  ? words("resources.discovery.disabled")
                  : words("resources.empty.message")
              }
              aria-label="DiscoveredResourcesView-Empty"
              onResetFilters={onResetFilters}
            />
          ) : (
            <Stack style={{ flex: "1 1 auto", minHeight: 0, height: "100%" }}>
              <StackItem isFilled style={{ minHeight: 0, height: "100%", overflow: "auto" }}>
                <DiscoveredResourcesTable
                  aria-label="DiscoveredResourcesView-Success"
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
    <PageContainer pageTitle={words("discovered_resources.title")}>
      <LoadingView ariaLabel="DiscoveredResourcesView-Loading" />
    </PageContainer>
  );
};
