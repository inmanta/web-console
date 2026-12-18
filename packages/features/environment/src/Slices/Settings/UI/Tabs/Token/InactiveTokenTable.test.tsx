import React from "react";
import { screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { words } from "@inmanta/web-console-core";
import { PaginationPageSizes } from "@inmanta/web-console-core/Domain/PageSize";
import { renderWithProviders } from "@inmanta/web-console-test-utils/Utils/renderWithProviders";
import { CustomDatePresenter } from "@inmanta/web-console-ui/Utils";
import {
  createRegisteredToken,
  createRegisteredTokens,
  getTimestampInDays,
} from "../../../Test/mockData";
import { InactiveTokenTable } from "./InactiveTokenTable";
import { TOKEN_TABLE_DEFAULT_PAGE_SIZE } from "./types";

const datePresenter = new CustomDatePresenter();

describe("InactiveTokenTable", () => {
  test("GIVEN a revoked token THEN its Expired column shows Revoked, without its expiry, revocation date or a revoke button", () => {
    const expiresAt = getTimestampInDays(10);
    const revokedAt = getTimestampInDays(-1);
    const token = createRegisteredToken({
      jti: "revoked",
      expires_at: expiresAt,
      revoked_at: revokedAt,
    });

    renderWithProviders(<InactiveTokenTable tokens={[token]} />);

    const row = screen.getByLabelText("token-row-revoked");
    expect(within(row).getByText(words("settings.tabs.token.status.revoked"))).toBeVisible();
    expect(within(row).queryByText(datePresenter.get(expiresAt).relative)).not.toBeInTheDocument();
    expect(within(row).queryByText(datePresenter.get(revokedAt).relative)).not.toBeInTheDocument();
    expect(within(row).queryByRole("button")).not.toBeInTheDocument();
  });

  test("GIVEN an expired token THEN its Expired column shows when it expired", () => {
    const expiresAt = getTimestampInDays(-1);
    const token = createRegisteredToken({ jti: "expired", expires_at: expiresAt });

    renderWithProviders(<InactiveTokenTable tokens={[token]} />);

    const row = screen.getByLabelText("token-row-expired");
    expect(within(row).getByText(datePresenter.get(expiresAt).relative)).toBeVisible();
    expect(
      within(row).queryByText(words("settings.tabs.token.status.revoked"))
    ).not.toBeInTheDocument();
  });

  test("GIVEN a token that was revoked after it expired THEN its Expired column shows Revoked", () => {
    const expiresAt = getTimestampInDays(-2);
    const token = createRegisteredToken({
      jti: "both",
      expires_at: expiresAt,
      revoked_at: getTimestampInDays(-1),
    });

    renderWithProviders(<InactiveTokenTable tokens={[token]} />);

    const row = screen.getByLabelText("token-row-both");
    expect(within(row).getByText(words("settings.tabs.token.status.revoked"))).toBeVisible();
    expect(within(row).queryByText(datePresenter.get(expiresAt).relative)).not.toBeInTheDocument();
  });

  test("GIVEN as many tokens as the default page size THEN all are shown on one page, with the pagination", () => {
    const tokens = createRegisteredTokens(TOKEN_TABLE_DEFAULT_PAGE_SIZE, {
      revoked_at: getTimestampInDays(-1),
    });

    renderWithProviders(<InactiveTokenTable tokens={tokens} />);

    expect(screen.getAllByLabelText(/^token-row-/)).toHaveLength(TOKEN_TABLE_DEFAULT_PAGE_SIZE);
    const pagination = screen.getByLabelText("inactive-tokens-Pagination");
    expect(within(pagination).getByRole("button", { name: "Go to next page" })).toBeDisabled();
  });

  test("GIVEN more tokens than the default page size THEN a page shows the default page size and the next page shows the rest", async () => {
    const tokens = createRegisteredTokens(TOKEN_TABLE_DEFAULT_PAGE_SIZE + 3, {
      revoked_at: getTimestampInDays(-1),
    });

    renderWithProviders(<InactiveTokenTable tokens={tokens} />);

    expect(screen.getAllByLabelText(/^token-row-/)).toHaveLength(TOKEN_TABLE_DEFAULT_PAGE_SIZE);
    expect(screen.getByLabelText("token-row-token-1")).toBeVisible();

    const pagination = screen.getByLabelText("inactive-tokens-Pagination");
    await userEvent.click(within(pagination).getByRole("button", { name: "Go to next page" }));

    expect(screen.getAllByLabelText(/^token-row-/)).toHaveLength(3);
    expect(
      screen.getByLabelText(`token-row-token-${TOKEN_TABLE_DEFAULT_PAGE_SIZE + 1}`)
    ).toBeVisible();
    expect(screen.queryByLabelText("token-row-token-1")).not.toBeInTheDocument();
  });

  test("GIVEN more tokens than the default page size WHEN a bigger page size is picked THEN all tokens are shown", async () => {
    const tokenCount = TOKEN_TABLE_DEFAULT_PAGE_SIZE + 3;
    const biggerPageSize = PaginationPageSizes[1].value;
    const tokens = createRegisteredTokens(tokenCount, { revoked_at: getTimestampInDays(-1) });

    renderWithProviders(<InactiveTokenTable tokens={tokens} />);

    await userEvent.click(screen.getByRole("button", { name: new RegExp(`of ${tokenCount}`) }));
    await userEvent.click(await screen.findByRole("menuitem", { name: `${biggerPageSize}` }));

    expect(screen.getAllByLabelText(/^token-row-/)).toHaveLength(tokenCount);
  });
});
