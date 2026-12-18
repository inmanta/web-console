import React from "react";
import { screen, waitFor, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { words } from "@inmanta/web-console-core";
import { renderWithProviders } from "@inmanta/web-console-test-utils/Utils/renderWithProviders";
import { setupTestServer } from "@inmanta/web-console-test-utils/Utils/setupTestServer";
import { CustomDatePresenter } from "@inmanta/web-console-ui/Utils";
import {
  createRegisteredToken,
  createRegisteredTokens,
  getTimestampInDays,
} from "../../../Test/mockData";
import { ActiveTokenTable } from "./ActiveTokenTable";
// formatClientTypes and getShortJti are tested on fixed values in helpers.test.ts.
import { formatClientTypes, getShortJti } from "./helpers";
import { TOKEN_TABLE_DEFAULT_PAGE_SIZE } from "./types";

const datePresenter = new CustomDatePresenter();

describe("ActiveTokenTable", () => {
  const server = setupTestServer();

  beforeAll(() => server.listen());
  afterEach(() => server.resetHandlers());
  afterAll(() => server.close());

  test("GIVEN an active token THEN its short id, creator, client types and expiry are shown", () => {
    const expiresAt = getTimestampInDays(30);
    const token = createRegisteredToken({
      jti: "aaaaaaaa-1111-1111-1111-111111111111",
      created_by: "alice",
      client_types: ["api", "compiler"],
      expires_at: expiresAt,
    });

    renderWithProviders(<ActiveTokenTable tokens={[token]} />);

    const row = screen.getByLabelText(`token-row-${token.jti}`);
    expect(within(row).getByText(getShortJti(token.jti))).toBeVisible();
    expect(within(row).getByText("alice")).toBeVisible();
    expect(within(row).getByText(formatClientTypes(token.client_types))).toBeVisible();
    expect(within(row).getByText(datePresenter.get(expiresAt).relative)).toBeVisible();
    expect(
      within(row).queryByText(words("settings.tabs.token.expiringSoon"), { exact: false })
    ).not.toBeInTheDocument();
    expect(within(row).getByRole("button", { name: `revoke-${token.jti}` })).toBeEnabled();
  });

  test("GIVEN an active token that expires within 3 days THEN its expiry is shown as a warning", () => {
    const expiresAt = getTimestampInDays(2);

    renderWithProviders(
      <ActiveTokenTable tokens={[createRegisteredToken({ expires_at: expiresAt })]} />
    );

    expect(screen.getByText(datePresenter.get(expiresAt).relative)).toBeVisible();
    expect(
      screen.getByText(words("settings.tabs.token.expiringSoon"), { exact: false })
    ).toBeInTheDocument();
  });

  test("GIVEN an active token without expiry THEN its expiry is shown as Never", () => {
    const token = createRegisteredToken({ jti: "no-expiry", expires_at: null });

    renderWithProviders(<ActiveTokenTable tokens={[token]} />);

    const row = screen.getByLabelText("token-row-no-expiry");
    expect(within(row).getByText(words("settings.tabs.token.expiry.never"))).toBeVisible();
  });

  test("GIVEN the jti of the created token THEN only its row is marked as the new token", () => {
    const createdToken = createRegisteredToken({ jti: "created" });
    const otherToken = createRegisteredToken({ jti: "other" });
    const createdTokenHint = words("settings.tabs.token.createdTokenHint");

    renderWithProviders(
      <ActiveTokenTable tokens={[createdToken, otherToken]} createdTokenJti={createdToken.jti} />
    );

    expect(
      within(screen.getByLabelText("token-row-created")).getByText(createdTokenHint)
    ).toBeInTheDocument();
    expect(
      within(screen.getByLabelText("token-row-other")).queryByText(createdTokenHint)
    ).not.toBeInTheDocument();
  });

  test("GIVEN a token WHEN revoke is confirmed THEN the dialog shows the token and the revoke call is made", async () => {
    let revokedJti: string | undefined;
    const token = createRegisteredToken({ jti: "cccccccc-1111", created_by: "carol" });

    server.use(
      http.delete("/api/v2/environment_auth/:jti", ({ params }) => {
        revokedJti = String(params.jti);

        return new HttpResponse(null, { status: 200 });
      })
    );

    renderWithProviders(<ActiveTokenTable tokens={[token]} />);

    await userEvent.click(screen.getByRole("button", { name: `revoke-${token.jti}` }));

    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByText(words("settings.tabs.token.revoke.title"))).toBeVisible();
    expect(within(dialog).getByText(words("settings.tabs.token.revoke.description"))).toBeVisible();
    expect(within(dialog).getByText(getShortJti(token.jti))).toBeVisible();
    expect(within(dialog).getByText(formatClientTypes(token.client_types))).toBeVisible();
    expect(within(dialog).getByText("carol")).toBeVisible();

    await userEvent.click(within(dialog).getByRole("button", { name: "confirm-revoke" }));

    await waitFor(() => expect(revokedJti).toBe(token.jti));
  });

  test("GIVEN a token WHEN the revoke call fails THEN its message is shown", async () => {
    const token = createRegisteredToken();

    server.use(
      http.delete("/api/v2/environment_auth/:jti", () =>
        HttpResponse.json({ message: "token not found" }, { status: 404 })
      )
    );

    renderWithProviders(<ActiveTokenTable tokens={[token]} />);

    await userEvent.click(screen.getByRole("button", { name: `revoke-${token.jti}` }));
    await userEvent.click(await screen.findByRole("button", { name: "confirm-revoke" }));

    expect(await screen.findByText("token not found", { exact: false })).toBeVisible();
  });

  test("GIVEN a token WHEN revoke is cancelled THEN no revoke call is made", async () => {
    let isDeleteCalled = false;
    const token = createRegisteredToken();

    server.use(
      http.delete("/api/v2/environment_auth/:jti", () => {
        isDeleteCalled = true;

        return new HttpResponse(null, { status: 200 });
      })
    );

    renderWithProviders(<ActiveTokenTable tokens={[token]} />);

    await userEvent.click(screen.getByRole("button", { name: `revoke-${token.jti}` }));
    await userEvent.click(await screen.findByRole("button", { name: words("cancel") }));

    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(isDeleteCalled).toBe(false);
  });

  test("GIVEN the last page WHEN its only token is gone and a token is added again THEN the page before it stays shown", async () => {
    const pageSize = TOKEN_TABLE_DEFAULT_PAGE_SIZE;
    const tokens = createRegisteredTokens(2 * pageSize + 1);
    const { rerender } = renderWithProviders(<ActiveTokenTable tokens={tokens} />);

    const pagination = screen.getByLabelText("active-tokens-Pagination");
    await userEvent.click(within(pagination).getByRole("button", { name: "Go to next page" }));
    await userEvent.click(within(pagination).getByRole("button", { name: "Go to next page" }));
    expect(screen.getAllByLabelText(/^token-row-/)).toHaveLength(1);

    rerender(<ActiveTokenTable tokens={tokens.slice(0, 2 * pageSize)} />);

    expect(screen.getAllByLabelText(/^token-row-/)).toHaveLength(pageSize);
    expect(screen.getByLabelText(`token-row-token-${pageSize + 1}`)).toBeVisible();

    rerender(<ActiveTokenTable tokens={tokens} />);

    expect(screen.getAllByLabelText(/^token-row-/)).toHaveLength(pageSize);
    expect(screen.getByLabelText(`token-row-token-${pageSize + 1}`)).toBeVisible();
  });
});
