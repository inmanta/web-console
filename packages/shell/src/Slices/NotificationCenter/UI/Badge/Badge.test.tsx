import { screen, waitFor } from "@testing-library/react";
import { HttpResponse } from "msw";
import { graphql } from "msw/graphql";
import type { GetPartialNotificationsQuery } from "@inmanta/web-console-core/Domain/GraphQL/generated/graphql";
import { GraphQLResponseBody } from "@inmanta/web-console-core/Queries/Helpers";
import * as Mock from "@inmanta/web-console-shell/Slices/NotificationCenter/Test/mockData";
import { testClient } from "@inmanta/web-console-test-utils/Utils/react-query-setup";
import { renderWithProviders } from "@inmanta/web-console-test-utils/Utils/renderWithProviders";
import { setupTestServer } from "@inmanta/web-console-test-utils/Utils/setupTestServer";
import { Badge } from "./Badge";

const setup = () => renderWithProviders(<Badge onClick={() => undefined} />);

const server = setupTestServer();

describe("Badge", () => {
  const queryBase = graphql.link("/api/v2/graphql");

  beforeAll(() => server.listen());
  afterEach(() => server.resetHandlers());
  afterAll(() => server.close());

  test.each`
    data                                                                                                      | condition                  | variant
    ${[]}                                                                                                     | ${"no notifications"}      | ${"read"}
    ${[{ node: Mock.readNotification }]}                                                                      | ${"only read"}             | ${"read"}
    ${[{ node: Mock.unreadNotification }]}                                                                    | ${"an unread"}             | ${"unread"}
    ${[{ node: Mock.unreadNotification }, { node: Mock.readNotification }]}                                   | ${"unread + read"}         | ${"unread"}
    ${[{ node: Mock.errorNotification }]}                                                                     | ${"an unread error"}       | ${"attention"}
    ${[{ node: Mock.errorNotification }, { node: Mock.unreadNotification }, { node: Mock.readNotification }]} | ${"error + unread + read"} | ${"attention"}
  `(
    "Given Badge WHEN notifications contain $condition THEN $variant variant is shown",
    async ({ data, variant }) => {
      server.use(
        queryBase.operation(() => {
          return HttpResponse.json<GraphQLResponseBody<GetPartialNotificationsQuery>>({
            data: {
              data: {
                notifications: {
                  edges: data,
                },
              },
              errors: [],
              extensions: {},
            },
          });
        })
      );
      setup();

      const button = await screen.findByRole("button", {
        name: "Badge-Success",
      });

      expect(button).toBeVisible();
      // Wait for the query to settle first — otherwise the `read` rows pass on the
      // identical loading default before the response is processed.
      await waitFor(() => expect(testClient.isFetching()).toBe(0));
      await waitFor(() => expect(button).toHaveAttribute("data-variant", variant));
    }
  );

  test("Given Badge WHEN request is loading THEN an enabled read badge is shown", () => {
    server.use(
      queryBase.operation(() =>
        HttpResponse.json<GraphQLResponseBody<GetPartialNotificationsQuery>>({
          data: { data: { notifications: { edges: [] } }, errors: [], extensions: {} },
        })
      )
    );
    setup();

    const badge = screen.getByRole("button", { name: "Badge-Success" });
    expect(badge).toBeVisible();
    expect(badge).toBeEnabled();
    expect(badge).toHaveAttribute("data-variant", "read");
  });

  test("Given Badge WHEN request fails THEN error is shown", async () => {
    server.use(
      queryBase.operation(() => {
        return HttpResponse.json({ errors: ["error"] }, { status: 500 });
      })
    );
    setup();
    expect(await screen.findByTestId("ToastAlert")).toBeVisible();
  });

  test("Given Badge WHEN request succeeds but experienced query language error THEN error is shown", async () => {
    server.use(
      queryBase.operation(() => {
        return HttpResponse.json({ data: { data: null, errors: ["error"], extensions: {} } });
      })
    );
    setup();
    expect(await screen.findByTestId("ToastAlert")).toBeVisible();
  });
});
