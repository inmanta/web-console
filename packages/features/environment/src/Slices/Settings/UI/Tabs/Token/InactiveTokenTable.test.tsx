import React from "react";
import { screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { words } from "@inmanta/web-console-core";
import { renderWithProviders } from "@inmanta/web-console-test-utils/Utils/renderWithProviders";
import { CustomDatePresenter } from "@inmanta/web-console-ui/Utils";
import {
  createRegisteredToken,
  createRegisteredTokens,
  getTimestampInDays,
} from "../../../Test/mockData";
import { InactiveTokenTable } from "./InactiveTokenTable";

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

  test("GIVEN 10 tokens THEN all are shown without pagination", () => {
    const tokens = createRegisteredTokens(10, { revoked_at: getTimestampInDays(-1) });

    renderWithProviders(<InactiveTokenTable tokens={tokens} />);

    expect(screen.getAllByLabelText(/^token-row-/)).toHaveLength(10);
    expect(screen.queryByLabelText("inactive-tokens-Pagination")).not.toBeInTheDocument();
  });

  test("GIVEN 23 tokens THEN 10 are shown per page and the next page shows the following 10", async () => {
    const tokens = createRegisteredTokens(23, { revoked_at: getTimestampInDays(-1) });

    renderWithProviders(<InactiveTokenTable tokens={tokens} />);

    expect(screen.getAllByLabelText(/^token-row-/)).toHaveLength(10);
    expect(screen.getByLabelText("token-row-token-1")).toBeVisible();

    const pagination = screen.getByLabelText("inactive-tokens-Pagination");
    await userEvent.click(within(pagination).getByRole("button", { name: "Go to next page" }));

    expect(screen.getAllByLabelText(/^token-row-/)).toHaveLength(10);
    expect(screen.getByLabelText("token-row-token-11")).toBeVisible();
    expect(screen.queryByLabelText("token-row-token-1")).not.toBeInTheDocument();
  });
});
