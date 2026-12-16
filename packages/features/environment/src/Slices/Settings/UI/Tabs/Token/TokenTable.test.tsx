import React from "react";
import { screen, waitFor, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { words } from "@inmanta/web-console-core";
import { renderWithProviders } from "@inmanta/web-console-test-utils/Utils/renderWithProviders";
import { setupTestServer } from "@inmanta/web-console-test-utils/Utils/setupTestServer";
import { CustomDatePresenter } from "@inmanta/web-console-ui/Utils";
import { createRegisteredToken, getTimestampInDays } from "../../../Test/mockData";
import { TokenTable } from "./TokenTable";
// formatClientTypes and getShortJti are tested on fixed values in helpers.test.ts.
import { formatClientTypes, getShortJti } from "./helpers";

const datePresenter = new CustomDatePresenter();

describe("TokenTable", () => {
  const server = setupTestServer();

  beforeAll(() => server.listen());
  afterEach(() => server.resetHandlers());
  afterAll(() => server.close());

  test("GIVEN an active token THEN its short id, creator, client types, expiry and status are shown", () => {
    const expiresAt = getTimestampInDays(30);
    const token = createRegisteredToken({
      jti: "aaaaaaaa-1111-1111-1111-111111111111",
      created_by: "alice",
      client_types: ["api", "compiler"],
      expires_at: expiresAt,
    });

    renderWithProviders(<TokenTable tokens={[token]} />);

    const row = screen.getByLabelText(`token-row-${token.jti}`);
    expect(within(row).getByText(getShortJti(token.jti))).toBeVisible();
    expect(within(row).getByText("alice")).toBeVisible();
    expect(within(row).getByText(formatClientTypes(token.client_types))).toBeVisible();
    expect(within(row).getByText(datePresenter.get(expiresAt).relative)).toBeVisible();
    expect(
      within(row).queryByText(words("settings.tabs.token.expiringSoon"), { exact: false })
    ).not.toBeInTheDocument();
    expect(within(row).getByText(words("settings.tabs.token.status.active"))).toBeVisible();
    expect(within(row).getByRole("button", { name: `revoke-${token.jti}` })).toBeEnabled();
  });

  test("GIVEN an active token that expires within 3 days THEN its expiry is shown as a warning", () => {
    const expiresAt = getTimestampInDays(2);

    renderWithProviders(<TokenTable tokens={[createRegisteredToken({ expires_at: expiresAt })]} />);

    expect(screen.getByText(datePresenter.get(expiresAt).relative)).toBeVisible();
    expect(
      screen.getByText(words("settings.tabs.token.expiringSoon"), { exact: false })
    ).toBeInTheDocument();
  });

  test("GIVEN a revoked token THEN its status shows when it was revoked and revoke is disabled", () => {
    const revokedAt = getTimestampInDays(-1);
    const token = createRegisteredToken({ revoked_at: revokedAt });

    renderWithProviders(<TokenTable tokens={[token]} />);

    const row = screen.getByLabelText(`token-row-${token.jti}`);
    expect(within(row).getByText(words("settings.tabs.token.status.revoked"))).toBeVisible();
    expect(within(row).getByText(datePresenter.get(revokedAt).relative)).toBeVisible();
    expect(within(row).getByRole("button", { name: `revoke-${token.jti}` })).toBeDisabled();
  });

  test("GIVEN an expired token THEN it is shown as expired without a warning and can be revoked", () => {
    const token = createRegisteredToken({ expires_at: getTimestampInDays(-1) });

    renderWithProviders(<TokenTable tokens={[token]} />);

    const row = screen.getByLabelText(`token-row-${token.jti}`);
    expect(within(row).getByText(words("settings.tabs.token.status.expired"))).toBeVisible();
    expect(
      within(row).queryByText(words("settings.tabs.token.expiringSoon"), { exact: false })
    ).not.toBeInTheDocument();
    expect(within(row).getByRole("button", { name: `revoke-${token.jti}` })).toBeEnabled();
  });

  test("GIVEN the jti of the created token THEN only its row is marked as the new token", () => {
    const createdToken = createRegisteredToken({ jti: "created" });
    const otherToken = createRegisteredToken({ jti: "other" });
    const createdTokenHint = words("settings.tabs.token.createdTokenHint");

    renderWithProviders(
      <TokenTable tokens={[createdToken, otherToken]} createdTokenJti={createdToken.jti} />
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

    renderWithProviders(<TokenTable tokens={[token]} />);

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

    renderWithProviders(<TokenTable tokens={[token]} />);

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

    renderWithProviders(<TokenTable tokens={[token]} />);

    await userEvent.click(screen.getByRole("button", { name: `revoke-${token.jti}` }));
    await userEvent.click(await screen.findByRole("button", { name: words("cancel") }));

    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(isDeleteCalled).toBe(false);
  });
});
