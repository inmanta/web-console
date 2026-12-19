import React from "react";
import { screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { words } from "@inmanta/web-console-core";
import { Token } from "@inmanta/web-console-core/Domain";
import { renderWithProviders } from "@inmanta/web-console-test-utils/Utils/renderWithProviders";
import { setupTestServer } from "@inmanta/web-console-test-utils/Utils/setupTestServer";
import { createJwt, createRegisteredToken } from "../../../Test/mockData";
import { Tab } from "./Tab";

const existingToken = createRegisteredToken({ jti: "existing" });
const createdToken = createRegisteredToken({ jti: "created" });

describe("Tokens Tab", () => {
  const server = setupTestServer();

  beforeAll(() => server.listen());
  afterEach(() => server.resetHandlers());
  afterAll(() => server.close());

  test("GIVEN a registry with a token WHEN a token is created THEN the registry lists it with the New label", async () => {
    let registeredTokens: Token[] = [existingToken];
    const createdTokenLabel = words("settings.tabs.token.createdTokenLabel");

    server.use(
      http.get("/api/v2/environment_auth", () => HttpResponse.json({ data: registeredTokens })),
      http.post("/api/v2/environment_auth", () => {
        registeredTokens = [existingToken, createdToken];

        return HttpResponse.json({ data: createJwt({ jti: createdToken.jti }) });
      })
    );

    renderWithProviders(<Tab />);

    expect(await screen.findByLabelText("token-row-existing")).toBeVisible();
    expect(screen.queryByText(createdTokenLabel)).not.toBeInTheDocument();

    await userEvent.click(
      screen.getByRole("button", { name: words("settings.tabs.token.create") })
    );

    const createdRow = await screen.findByLabelText("token-row-created");
    expect(within(createdRow).getByText(createdTokenLabel)).toBeVisible();
    expect(
      within(screen.getByLabelText("token-row-existing")).queryByText(createdTokenLabel)
    ).not.toBeInTheDocument();
  });
});
