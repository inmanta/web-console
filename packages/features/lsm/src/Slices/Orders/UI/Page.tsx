import React, { useContext, useMemo } from "react";
import { Stack, StackItem } from "@patternfly/react-core";
import { words } from "@inmanta/web-console-core";
import { usePaginatedTable } from "@inmanta/web-console-core/Common";
import { DependencyContext } from "@inmanta/web-console-core/Dependency";
import { SortKey } from "@inmanta/web-console-core/Domain/ServiceOrderModel";
import { useGetOrders } from "@inmanta/web-console-core/Queries/Slices/Order";
import { EmptyView } from "@inmanta/web-console-ui/Components/EmptyView";
import { ErrorView } from "@inmanta/web-console-ui/Components/ErrorView";
import { LoadingView } from "@inmanta/web-console-ui/Components/LoadingView";
import { PageContainer } from "@inmanta/web-console-ui/Components/PageContainer";
import { PaginationWidget } from "@inmanta/web-console-ui/Components/PaginationWidget";
import { OrdersTable } from "./OrdersTable";
import { OrdersTableControls } from "./OrdersTableControls";
import { createOrdersTablePresenter } from "./OrdersTablePresenter";

/**
 * The orders page: a paginated list of the service orders.
 *
 * @returns {React.FC} The orders page.
 */
export const Page: React.FC = () => {
  const tablePresenter = useMemo(() => createOrdersTablePresenter(), []);
  const { orchestratorProvider } = useContext(DependencyContext);
  const { currentPage, setCurrentPage, pageSize, setPageSize, sort, setSort } = usePaginatedTable<
    undefined,
    SortKey
  >({
    route: "Orders",
    defaultSort: { name: "created_at", order: "desc" },
  });

  const { data, isSuccess, isError, error, refetch } = useGetOrders().useContinuous({
    sort,
    pageSize,
    currentPage,
  });

  const disabledOrderView = !orchestratorProvider.isOrderViewEnabled();

  if (isError) {
    return (
      <PageContainer pageTitle={words("orders.title")}>
        <ErrorView ariaLabel="OrdersView-Error" retry={refetch} message={error.message} />
      </PageContainer>
    );
  }

  if (isSuccess) {
    return (
      <PageContainer
        pageTitle={words("orders.title")}
        style={{ display: "flex", flexDirection: "column" }}
      >
        <OrdersTableControls
          paginationWidget={
            <PaginationWidget
              data={data}
              pageSize={pageSize}
              setPageSize={setPageSize}
              setCurrentPage={setCurrentPage}
            />
          }
        />
        {data.data.length <= 0 || disabledOrderView ? (
          <EmptyView
            message={disabledOrderView ? words("orders.disabled") : words("orders.table.empty")}
            aria-label="OrdersView-Empty"
          />
        ) : (
          <Stack hasGutter style={{ flex: "1 1 auto", minHeight: 0, height: "100%" }}>
            <StackItem
              isFilled
              style={{ minHeight: 0, height: "100%", overflow: "auto" }}
              aria-label="OrdersView-Success"
            >
              <OrdersTable
                rows={tablePresenter.createRows(data.data)}
                tablePresenter={tablePresenter}
                sort={sort}
                setSort={setSort}
              />
            </StackItem>
          </Stack>
        )}
      </PageContainer>
    );
  }

  return (
    <PageContainer pageTitle={words("orders.title")}>
      <LoadingView ariaLabel="OrdersView-Loading" />
    </PageContainer>
  );
};
