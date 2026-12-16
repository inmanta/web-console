import React from "react";
import { screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { words } from "@inmanta/web-console-core";
import { Token } from "@inmanta/web-console-core/Domain";
import { renderWithProviders } from "@inmanta/web-console-test-utils/Utils/renderWithProviders";
import { setupTestServer } from "@inmanta/web-console-test-utils/Utils/setupTestServer";
import { createRegisteredToken, getTimestampInDays } from "../../../Test/mockData";
import { RegisteredTokensCard } from "./RegisteredTokensCard";
import { TokenFilter } from "./types";

const activeToken = createRegisteredToken({ jti: "active" });
const revokedToken = createRegisteredToken({ jti: "revoked", revoked_at: getTimestampInDays(-1) });
const expiredToken = createRegisteredToken({ jti: "expired", expires_at: getTimestampInDays(-1) });

const getFilterButton = (filter: TokenFilter, count: number) =>
  screen.getByRole("button", { name: words(`settings.tabs.token.filter.${filter}`)(count) });

describe("RegisteredTokensCard", () => {
  const server = setupTestServer();

  beforeAll(() => server.listen());
  afterEach(() => server.resetHandlers());
  afterAll(() => server.close());

  const serveTokens = (tokens: Token[]) =>
    server.use(http.get("/api/v2/environment_auth", () => HttpResponse.json({ data: tokens })));

  test("GIVEN no registered tokens THEN the empty view is shown", async () => {
    serveTokens([]);

    renderWithProviders(<RegisteredTokensCard />);

    expect(await screen.findByLabelText("RegisteredTokens-Empty")).toBeVisible();
  });

  test("GIVEN active, revoked and expired tokens THEN only the active ones are shown until All is picked", async () => {
    serveTokens([activeToken, revokedToken, expiredToken]);

    renderWithProviders(<RegisteredTokensCard />);

    expect(await screen.findByLabelText("token-row-active")).toBeVisible();
    expect(screen.queryByLabelText("token-row-revoked")).not.toBeInTheDocument();
    expect(screen.queryByLabelText("token-row-expired")).not.toBeInTheDocument();
    expect(getFilterButton("active", 1)).toHaveAttribute("aria-pressed", "true");

    await userEvent.click(getFilterButton("all", 3));

    expect(screen.getByLabelText("token-row-active")).toBeVisible();
    expect(screen.getByLabelText("token-row-revoked")).toBeVisible();
    expect(screen.getByLabelText("token-row-expired")).toBeVisible();
  });

  test("GIVEN only revoked and expired tokens THEN the empty view for active tokens is shown", async () => {
    serveTokens([revokedToken, expiredToken]);

    renderWithProviders(<RegisteredTokensCard />);

    expect(await screen.findByText(words("settings.tabs.token.emptyActive"))).toBeVisible();

    await userEvent.click(getFilterButton("all", 2));

    expect(screen.getByLabelText("token-row-revoked")).toBeVisible();
  });

  test("GIVEN an active token WHEN it is revoked THEN the refreshed list no longer shows it", async () => {
    let tokens: Token[] = [activeToken];

    server.use(
      http.get("/api/v2/environment_auth", () => HttpResponse.json({ data: tokens })),
      http.delete("/api/v2/environment_auth/:jti", () => {
        tokens = [{ ...activeToken, revoked_at: getTimestampInDays(0) }];

        return new HttpResponse(null, { status: 200 });
      })
    );

    renderWithProviders(<RegisteredTokensCard />);

    await userEvent.click(await screen.findByRole("button", { name: "revoke-active" }));
    await userEvent.click(await screen.findByRole("button", { name: "confirm-revoke" }));

    expect(await screen.findByText(words("settings.tabs.token.emptyActive"))).toBeVisible();
  });

  test("GIVEN the list request fails THEN the error view is shown", async () => {
    server.use(
      http.get("/api/v2/environment_auth", () =>
        HttpResponse.json({ message: "boom" }, { status: 500 })
      )
    );

    renderWithProviders(<RegisteredTokensCard />);

    expect(await screen.findByLabelText("RegisteredTokens-Failed")).toBeVisible();
  });
});
