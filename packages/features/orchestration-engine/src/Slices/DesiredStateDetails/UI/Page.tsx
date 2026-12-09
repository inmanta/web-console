import React, { useCallback, useMemo, useState } from "react";
import { Label, Stack, StackItem } from "@patternfly/react-core";
import { Resource, hasAnySetValue, words } from "@inmanta/web-console-core";
import { usePaginatedTable } from "@inmanta/web-console-core/Common";
import { useGetVersionResources } from "@inmanta/web-console-core/Queries/Slices/DesiredState";
import { useRouteParams } from "@inmanta/web-console-core/Routing";
import { EmptyView } from "@inmanta/web-console-ui/Components/EmptyView";
import { ErrorView } from "@inmanta/web-console-ui/Components/ErrorView";
import { FilterDrawer, countActiveFilters } from "@inmanta/web-console-ui/Components/FilterDrawer";
import { LoadingView } from "@inmanta/web-console-ui/Components/LoadingView";
import { PageContainer } from "@inmanta/web-console-ui/Components/PageContainer";
import { PaginationWidget } from "@inmanta/web-console-ui/Components/PaginationWidget";
import { DesiredStateDetailsFilterWidget } from "./FilterWidget";
import { VersionResourceTable } from "./VersionResourceTable";
import { VersionResourceTableControls } from "./VersionResourceTableControls";
import { createVersionResourceTablePresenter } from "./VersionResourceTablePresenter";

/**
 * Reads the version from the route and renders the desired state details page for it.
 *
 * @returns {React.FC} The desired state details page.
 */
export const DesiredStateDetailsPage: React.FC = () => {
  const { version } = useRouteParams<"DesiredStateDetails">();

  return <Page version={version} />;
};

/**
 * The desired state details page: a filterable, paginated list of the resources of a desired state version.
 *
 * @props {object} props - The props of the component.
 *  @prop {string} version - The desired state version.
 *
 * @returns {React.FC<{ version: string }>} The desired state details page.
 */
export const Page: React.FC<{ version: string }> = ({ version }) => {
  const tablePresenter = useMemo(() => createVersionResourceTablePresenter(), []);
  const [isDrawerExpanded, setIsDrawerExpanded] = useState(false);
  const { currentPage, setCurrentPage, pageSize, setPageSize, filter, setFilter, sort, setSort } =
    usePaginatedTable<Resource.FilterFromVersion, Resource.SortKeyFromVersion>({
      route: "DesiredStateDetails",
      defaultSort: { name: "resource_type", order: "asc" },
    });

  const activeFilterCount = useMemo(() => countActiveFilters(filter), [filter]);
  const onResetFilters = hasAnySetValue(filter) ? () => setFilter({}) : undefined;

  const onCloseFilterWidget = useCallback(() => setIsDrawerExpanded(false), []);

  const { data, isSuccess, isError, error, refetch } = useGetVersionResources({
    version,
    pageSize,
    filter,
    sort,
    currentPage,
  }).useContinuous();

  const pageTitle = words("details");
  const versionLabel = (
    <Label color="purple" data-testid="version-label">
      {words("versionLabel")(version)}
    </Label>
  );

  if (isError) {
    return (
      <PageContainer pageTitle={pageTitle} titleAddon={versionLabel}>
        <ErrorView
          ariaLabel="VersionResourcesTable-Error"
          retry={refetch}
          message={error.message}
        />
      </PageContainer>
    );
  }

  if (isSuccess) {
    return (
      <PageContainer
        pageTitle={pageTitle}
        titleAddon={versionLabel}
        toolbar={
          <VersionResourceTableControls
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
          panelContent={<DesiredStateDetailsFilterWidget onClose={onCloseFilterWidget} />}
        >
          {data.data.length <= 0 ? (
            <EmptyView
              message={words("resources.empty.message")}
              aria-label="VersionResourcesTable-Empty"
              onResetFilters={onResetFilters}
            />
          ) : (
            <Stack style={{ flex: "1 1 auto", minHeight: 0, height: "100%" }}>
              <StackItem isFilled style={{ minHeight: 0, height: "100%", overflow: "auto" }}>
                <VersionResourceTable
                  aria-label="VersionResourcesTable-Success"
                  version={version}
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
    <PageContainer pageTitle={pageTitle} titleAddon={versionLabel}>
      <LoadingView ariaLabel="VersionResourcesTable-Loading" />
    </PageContainer>
  );
};
