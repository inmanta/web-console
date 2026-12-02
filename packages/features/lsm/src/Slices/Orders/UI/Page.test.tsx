import { act } from "react";
import { Page } from "@patternfly/react-core";
import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { axe } from "jest-axe";
import { delay, http, HttpResponse } from "msw";
import { words } from "@inmanta/web-console-core";
import { REFETCH_INTERVAL } from "@inmanta/web-console-core/Queries/Helpers";
import { lsmFeature } from "@inmanta/web-console-feature-lsm";
import { baseSetup } from "@inmanta/web-console-test-utils/Utils/base-setup";
import { testClient } from "@inmanta/web-console-test-utils/Utils/react-query-setup";
import { setupTestServer } from "@inmanta/web-console-test-utils/Utils/setupTestServer";
import { emptyOrdersResponse, ordersResponse } from "../Test/mockData";
import { OrdersPage } from ".";

const OrderPage = (
  <Page>
    <OrdersPage />
  </Page>
);

describe("Order Page", () => {
  const server = setupTestServer();

  beforeAll(() => {
    server.listen();
  });
  beforeEach(() => {
    server.resetHandlers();
  });
  afterEach(() => {
    vi.useRealTimers();
    testClient.clear();
  });
  afterAll(() => {
    server.close();
  });

  test("OrdersView shows empty table", async () => {
    server.use(
      http.get("/lsm/v2/order", async () => {
        await delay(200);

        return HttpResponse.json(emptyOrdersResponse);
      })
    );
    const { component } = baseSetup(OrderPage, [lsmFeature]);

    render(component);

    expect(screen.getByRole("region", { name: "OrdersView-Loading" })).toBeInTheDocument();

    expect(await screen.findByRole("generic", { name: "OrdersView-Empty" })).toBeInTheDocument();

    await act(async () => {
      const results = await axe(document.body);

      expect(results).toHaveNoViolations();
    });
  });

  test("OrdersView shows failed table", async () => {
    server.use(
      http.get("/lsm/v2/order", () => {
        return HttpResponse.json({ message: "something went wrong" }, { status: 500 });
      })
    );

    const { component } = baseSetup(OrderPage, [lsmFeature]);

    render(component);

    expect(await screen.findByRole("region", { name: "OrdersView-Error" })).toBeInTheDocument();

    await act(async () => {
      const results = await axe(document.body);

      expect(results).toHaveNoViolations();
    });
  });

  test("OrdersView shows success table", async () => {
    server.use(
      http.get("/lsm/v2/order", () => {
        return HttpResponse.json(ordersResponse);
      })
    );
    const { component } = baseSetup(OrderPage, [lsmFeature]);

    render(component);

    expect(await screen.findByRole("generic", { name: "OrdersView-Success" })).toBeInTheDocument();

    const rows = await screen.findAllByRole("row", {
      name: "ServiceOrderRow",
    });

    expect(rows).toHaveLength(4);

    await act(async () => {
      const results = await axe(document.body);

      expect(results).toHaveNoViolations();
    });
  });

  test("OrdersView shows updated table", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    let counter = 0;
    server.use(
      http.get("/lsm/v2/order", () => {
        if (counter < 1) {
          counter++;

          return HttpResponse.json(emptyOrdersResponse);
        }

        return HttpResponse.json(ordersResponse);
      })
    );

    const { component } = baseSetup(OrderPage, [lsmFeature]);

    render(component);

    expect(await screen.findByRole("generic", { name: "OrdersView-Empty" })).toBeInTheDocument();

    await act(() => vi.advanceTimersByTimeAsync(REFETCH_INTERVAL));

    expect(await screen.findByRole("generic", { name: "OrdersView-Success" })).toBeInTheDocument();

    await act(async () => {
      const results = await axe(document.body);

      expect(results).toHaveNoViolations();
    });
  });

  test("GIVEN OrdersView WHEN sorting changes AND we are not on the first page THEN we are sent back to the first page", async () => {
    server.use(
      http.get("/lsm/v2/order", ({ request }) => {
        if (request.url.includes("&end=fake-first-param")) {
          return HttpResponse.json({
            ...ordersResponse,
            metadata: {
              total: 103,
              before: 100,
              after: 0,
              page_size: 100,
            },
            data: ordersResponse.data.slice(0, 2),
          });
        }

        return HttpResponse.json({
          ...ordersResponse,
          links: {
            ...ordersResponse.links,
            next: "/fake-link?end=fake-first-param",
          },
          metadata: {
            total: 103,
            before: 0,
            after: 83,
            page_size: 100,
          },
        });
      })
    );

    const { component } = baseSetup(OrderPage, [lsmFeature]);

    render(component);

    const rows = await screen.findAllByRole("row", {
      name: "ServiceOrderRow",
    });

    expect(rows).toHaveLength(4);

    const nextPageButton = screen.getByLabelText("Go to next page");

    await userEvent.click(nextPageButton);

    const nextPageRows = await screen.findAllByRole("row", {
      name: "ServiceOrderRow",
    });

    expect(nextPageRows).toHaveLength(2);

    //sort on the second page
    await userEvent.click(screen.getByRole("button", { name: words("orders.column.created_at") }));

    const firstPageRows = await screen.findAllByRole("row", {
      name: "ServiceOrderRow",
    });

    expect(firstPageRows).toHaveLength(4);
  });
});
