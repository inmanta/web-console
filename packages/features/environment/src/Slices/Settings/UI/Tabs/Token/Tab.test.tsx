import React from "react";
import { screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { words } from "@inmanta/web-console-core";
import { Token } from "@inmanta/web-console-core/Domain";
import { renderWithProviders } from "@inmanta/web-console-test-utils/Utils/renderWithProviders";
import { setupTestServer } from "@inmanta/web-console-test-utils/Utils/setupTestServer";
import { Tab } from "./Tab";

const createdToken: Token = {
  jti: "11111111-1111-1111-1111-111111111111",
  created_by: "admin",
  client_types: ["api"],
  environment: null,
  issued_at: "2026-07-04T10:00:00+00:00",
  expires_at: null,
  revoked_at: null,
  last_used: null,
};

describe("Tokens Tab", () => {
  const server = setupTestServer();

  beforeAll(() => server.listen());
  afterEach(() => server.resetHandlers());
  afterAll(() => server.close());

  test("GIVEN an empty registry WHEN a token is created THEN the registry lists it", async () => {
    let registeredTokens: Token[] = [];

    server.use(
      http.get("/api/v2/environment_auth", () => HttpResponse.json({ data: registeredTokens })),
      http.post("/api/v2/environment_auth", () => {
        registeredTokens = [createdToken];

        return HttpResponse.json({ data: "tokenstring123" });
      })
    );

    renderWithProviders(<Tab />);

    expect(await screen.findByLabelText("TokenTable-Empty")).toBeVisible();

    await userEvent.click(
      screen.getByRole("button", { name: words("settings.tabs.token.create") })
    );

    expect(await screen.findByLabelText(`token-row-${createdToken.jti}`)).toBeVisible();
  });
});
