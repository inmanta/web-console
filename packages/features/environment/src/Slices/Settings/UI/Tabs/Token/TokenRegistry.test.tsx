import React from "react";
import { screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { words } from "@inmanta/web-console-core";
import { Token } from "@inmanta/web-console-core/Domain";
import { PaginationPageSizes } from "@inmanta/web-console-core/Domain/PageSize";
import { renderWithProviders } from "@inmanta/web-console-test-utils/Utils/renderWithProviders";
import { setupTestServer } from "@inmanta/web-console-test-utils/Utils/setupTestServer";
import {
  createRegisteredToken,
  createRegisteredTokens,
  getTimestampInDays,
} from "../../../Test/mockData";
import { TokenRegistry } from "./TokenRegistry";
import { TOKEN_TABLE_DEFAULT_PAGE_SIZE } from "./types";

const activeToken = createRegisteredToken({ jti: "active" });
const revokedToken = createRegisteredToken({ jti: "revoked", revoked_at: getTimestampInDays(-1) });
const expiredToken = createRegisteredToken({ jti: "expired", expires_at: getTimestampInDays(-1) });

describe("TokenRegistry", () => {
  const server = setupTestServer();

  beforeAll(() => server.listen());
  afterEach(() => server.resetHandlers());
  afterAll(() => server.close());

  const serveTokens = (tokens: Token[]) =>
    server.use(http.get("/api/v2/environment_auth", () => HttpResponse.json({ data: tokens })));

  test("GIVEN no registered tokens THEN both cards show their empty view, without a pagination", async () => {
    serveTokens([]);

    renderWithProviders(<TokenRegistry />);

    expect(await screen.findByLabelText("ActiveTokens-Empty")).toBeVisible();
    expect(screen.getByLabelText("InactiveTokens-Empty")).toBeVisible();
    expect(screen.queryByLabelText("active-tokens-Pagination")).not.toBeInTheDocument();
    expect(screen.queryByLabelText("inactive-tokens-Pagination")).not.toBeInTheDocument();
  });

  test.each`
    tableName            | overrides
    ${"active-tokens"}   | ${{}}
    ${"inactive-tokens"} | ${{ revoked_at: getTimestampInDays(-1) }}
  `(
    "GIVEN more tokens than the default page size THEN the $tableName pagination moves to the next page and changes the page size",
    async ({ tableName, overrides }) => {
      const pageSize = TOKEN_TABLE_DEFAULT_PAGE_SIZE;
      const tokenCount = pageSize + 3;

      serveTokens(createRegisteredTokens(tokenCount, overrides));

      renderWithProviders(<TokenRegistry />);

      const table = await screen.findByLabelText(`${tableName}-table`);
      expect(within(table).getAllByLabelText(/^token-row-/)).toHaveLength(pageSize);

      const pagination = screen.getByLabelText(`${tableName}-Pagination`);
      await userEvent.click(within(pagination).getByRole("button", { name: "Go to next page" }));

      expect(within(table).getAllByLabelText(/^token-row-/)).toHaveLength(3);
      expect(within(table).getByLabelText(`token-row-token-${pageSize + 1}`)).toBeVisible();

      await userEvent.click(screen.getByRole("button", { name: new RegExp(`of ${tokenCount}`) }));
      await userEvent.click(
        await screen.findByRole("menuitem", { name: `${PaginationPageSizes[1].value}` })
      );

      expect(within(table).getAllByLabelText(/^token-row-/)).toHaveLength(tokenCount);
    }
  );

  test("GIVEN active, revoked and expired tokens THEN each card shows its count and the active one is in the active table and the others in the inactive table", async () => {
    serveTokens([activeToken, revokedToken, expiredToken]);

    renderWithProviders(<TokenRegistry />);

    const activeTable = await screen.findByLabelText("active-tokens-table");
    const inactiveTable = screen.getByLabelText("inactive-tokens-table");

    const activeTitle = screen.getByRole("heading", {
      name: new RegExp(`^${words("settings.tabs.token.active.title")}`),
    });
    const inactiveTitle = screen.getByRole("heading", {
      name: new RegExp(`^${words("settings.tabs.token.inactive.title")}`),
    });

    expect(within(activeTitle).getByText("1")).toBeVisible();
    expect(within(inactiveTitle).getByText("2")).toBeVisible();

    expect(within(activeTable).getByLabelText("token-row-active")).toBeVisible();
    expect(within(activeTable).queryByLabelText("token-row-revoked")).not.toBeInTheDocument();
    expect(within(activeTable).queryByLabelText("token-row-expired")).not.toBeInTheDocument();

    expect(within(inactiveTable).getByLabelText("token-row-revoked")).toBeVisible();
    expect(within(inactiveTable).getByLabelText("token-row-expired")).toBeVisible();
    expect(within(inactiveTable).queryByLabelText("token-row-active")).not.toBeInTheDocument();
  });

  test("GIVEN an active token WHEN it is revoked THEN the refreshed registry moves it to the inactive table", async () => {
    let tokens: Token[] = [activeToken];

    server.use(
      http.get("/api/v2/environment_auth", () => HttpResponse.json({ data: tokens })),
      http.delete("/api/v2/environment_auth/:jti", () => {
        tokens = [{ ...activeToken, revoked_at: getTimestampInDays(0) }];

        return new HttpResponse(null, { status: 200 });
      })
    );

    renderWithProviders(<TokenRegistry />);

    expect(await screen.findByLabelText("InactiveTokens-Empty")).toBeVisible();

    await userEvent.click(await screen.findByRole("button", { name: "revoke-active" }));
    await userEvent.click(await screen.findByRole("button", { name: "confirm-revoke" }));

    expect(await screen.findByLabelText("ActiveTokens-Empty")).toBeVisible();
    expect(
      within(screen.getByLabelText("inactive-tokens-table")).getByLabelText("token-row-active")
    ).toBeVisible();
  });

  test("GIVEN the list request fails THEN both cards show the error view", async () => {
    server.use(
      http.get("/api/v2/environment_auth", () =>
        HttpResponse.json({ message: "boom" }, { status: 500 })
      )
    );

    renderWithProviders(<TokenRegistry />);

    expect(await screen.findByLabelText("ActiveTokens-Failed")).toBeVisible();
    expect(screen.getByLabelText("InactiveTokens-Failed")).toBeVisible();
  });
});
