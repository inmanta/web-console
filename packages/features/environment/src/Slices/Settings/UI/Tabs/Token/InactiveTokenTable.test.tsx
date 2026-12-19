import React from "react";
import { screen, within } from "@testing-library/react";
import { words } from "@inmanta/web-console-core";
import { renderWithProviders } from "@inmanta/web-console-test-utils/Utils/renderWithProviders";
import { CustomDatePresenter } from "@inmanta/web-console-ui/Utils";
import { createRegisteredToken, getTimestampInDays } from "../../../Test/mockData";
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
});
