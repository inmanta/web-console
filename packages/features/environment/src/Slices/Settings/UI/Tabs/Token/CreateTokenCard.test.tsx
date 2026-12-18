import React from "react";
import { screen, waitFor } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { words } from "@inmanta/web-console-core";
import { TokenInfo } from "@inmanta/web-console-core/Domain";
import { renderWithProviders } from "@inmanta/web-console-test-utils/Utils/renderWithProviders";
import { setupTestServer } from "@inmanta/web-console-test-utils/Utils/setupTestServer";
import { CreateTokenCard } from "./CreateTokenCard";
import { DEFAULT_EXPIRY_SECONDS } from "./ExpiryInput";

const CREATED_TOKEN = "tokenstring123";
const ONE_HOUR_SECONDS = 3600;

const getCreateButton = () =>
  screen.getByRole("button", { name: words("settings.tabs.token.create") });

const selectExpiry = (optionLabel: string) =>
  userEvent.selectOptions(
    screen.getByRole("combobox", { name: words("settings.tabs.token.expiry") }),
    screen.getByRole("option", { name: optionLabel })
  );

const getCustomExpiryInput = () =>
  screen.getByRole("spinbutton", { name: "UnitInput-token-expiry-custom" });

const getClientTypesToggle = (selectedLabels: string[]) =>
  screen.getByRole("button", {
    name: words("settings.tabs.token.clientTypes.summary")(
      selectedLabels.join(words("settings.tabs.token.clientTypes.separator"))
    ),
  });

describe("CreateTokenCard", () => {
  const server = setupTestServer();
  let requestBody: TokenInfo | undefined;

  beforeAll(() => server.listen());
  beforeEach(() => {
    requestBody = undefined;
    server.use(
      http.post<never, TokenInfo>("/api/v2/environment_auth", async ({ request }) => {
        requestBody = await request.json();

        return HttpResponse.json({ data: CREATED_TOKEN });
      })
    );
  });
  afterEach(() => server.resetHandlers());
  afterAll(() => server.close());

  test("GIVEN the default form WHEN Create token is clicked THEN an API token with the default expiry is created and shown", async () => {
    const onTokenCreated = vi.fn();
    renderWithProviders(<CreateTokenCard onTokenCreated={onTokenCreated} />);

    expect(
      screen.queryByText(words("settings.tabs.token.created.title"), { exact: false })
    ).not.toBeInTheDocument();

    await userEvent.click(getCreateButton());

    await waitFor(() =>
      expect(requestBody).toEqual({ client_types: ["api"], expire: DEFAULT_EXPIRY_SECONDS })
    );
    expect(
      await screen.findByRole("textbox", { name: words("settings.tabs.token.created.title") })
    ).toHaveValue(CREATED_TOKEN);
    expect(screen.getByText(words("settings.tabs.token.created.hint"))).toBeVisible();
    expect(onTokenCreated).toHaveBeenCalledWith(CREATED_TOKEN);
  });

  test("GIVEN the collapsed client types WHEN compiler is picked instead of API THEN the summary follows and a compiler token is created", async () => {
    renderWithProviders(<CreateTokenCard onTokenCreated={vi.fn()} />);
    const apiLabel = words("settings.tabs.token.clientTypes.api");
    const compilerLabel = words("settings.tabs.token.clientTypes.compiler");

    expect(screen.queryByRole("button", { name: compilerLabel })).not.toBeInTheDocument();

    await userEvent.click(getClientTypesToggle([apiLabel]));

    expect(screen.getByRole("button", { name: apiLabel })).toHaveAttribute("aria-pressed", "true");

    await userEvent.click(screen.getByRole("button", { name: apiLabel }));
    await userEvent.click(screen.getByRole("button", { name: compilerLabel }));

    expect(getClientTypesToggle([compilerLabel])).toBeVisible();

    await userEvent.click(getCreateButton());

    await waitFor(() => expect(requestBody).toMatchObject({ client_types: ["compiler"] }));
  });

  test("GIVEN no client type is selected THEN an error is shown and Create token is disabled", async () => {
    renderWithProviders(<CreateTokenCard onTokenCreated={vi.fn()} />);
    const apiLabel = words("settings.tabs.token.clientTypes.api");

    await userEvent.click(getClientTypesToggle([apiLabel]));
    await userEvent.click(screen.getByRole("button", { name: apiLabel }));

    expect(screen.getByText(words("settings.tabs.token.clientTypes.required"))).toBeVisible();
    expect(getClientTypesToggle([])).toBeVisible();
    expect(getCreateButton()).toBeDisabled();
  });

  test.each`
    optionLabel                                    | expectedBody
    ${words("settings.tabs.token.expiry.oneHour")} | ${{ client_types: ["api"], expire: ONE_HOUR_SECONDS }}
    ${words("settings.tabs.token.expiry.never")}   | ${{ client_types: ["api"] }}
  `(
    "GIVEN the expiry $optionLabel WHEN Create token is clicked THEN $expectedBody is sent",
    async ({ optionLabel, expectedBody }) => {
      renderWithProviders(<CreateTokenCard onTokenCreated={vi.fn()} />);

      await selectExpiry(optionLabel);
      await userEvent.click(getCreateButton());

      await waitFor(() => expect(requestBody).toEqual(expectedBody));
    }
  );

  test("GIVEN a custom expiry of 12 hours WHEN Create token is clicked THEN expire is 12 hours", async () => {
    renderWithProviders(<CreateTokenCard onTokenCreated={vi.fn()} />);

    await selectExpiry(words("settings.tabs.token.expiry.custom"));
    await userEvent.type(getCustomExpiryInput(), "12");
    await userEvent.selectOptions(
      screen.getByRole("combobox", { name: words("unitInput.unitSelect.ariaLabel") }),
      "h"
    );
    await userEvent.click(getCreateButton());

    await waitFor(() =>
      expect(requestBody).toEqual({ client_types: ["api"], expire: 12 * ONE_HOUR_SECONDS })
    );
  });

  test("GIVEN Custom is picked THEN Create token is disabled until an amount is entered", async () => {
    renderWithProviders(<CreateTokenCard onTokenCreated={vi.fn()} />);

    await selectExpiry(words("settings.tabs.token.expiry.custom"));

    expect(getCreateButton()).toBeDisabled();

    await userEvent.type(getCustomExpiryInput(), "2");

    expect(getCreateButton()).toBeEnabled();
  });

  test("GIVEN a custom expiry WHEN a preset and then Custom are picked again THEN the custom amount starts blank", async () => {
    renderWithProviders(<CreateTokenCard onTokenCreated={vi.fn()} />);

    await selectExpiry(words("settings.tabs.token.expiry.custom"));
    await userEvent.type(getCustomExpiryInput(), "12");
    await selectExpiry(words("settings.tabs.token.expiry.oneHour"));
    await selectExpiry(words("settings.tabs.token.expiry.custom"));

    expect(getCustomExpiryInput()).toHaveValue(null);
    expect(getCreateButton()).toBeDisabled();
  });

  test("GIVEN an invalid custom expiry THEN Create token is disabled until the expiry is fixed", async () => {
    renderWithProviders(<CreateTokenCard onTokenCreated={vi.fn()} />);

    await selectExpiry(words("settings.tabs.token.expiry.custom"));
    await userEvent.type(getCustomExpiryInput(), "-5");

    expect(getCreateButton()).toBeDisabled();

    await selectExpiry(words("settings.tabs.token.expiry.oneHour"));

    expect(getCreateButton()).toBeEnabled();
  });

  test("GIVEN the server fails WHEN Create token is clicked THEN its message is shown", async () => {
    server.use(
      http.post("/api/v2/environment_auth", () =>
        HttpResponse.json({ message: "wrong params" }, { status: 400 })
      )
    );
    renderWithProviders(<CreateTokenCard onTokenCreated={vi.fn()} />);

    await userEvent.click(getCreateButton());

    expect(await screen.findByText("wrong params", { exact: false })).toBeVisible();
    expect(
      screen.queryByRole("textbox", { name: words("settings.tabs.token.created.title") })
    ).not.toBeInTheDocument();
  });
});
