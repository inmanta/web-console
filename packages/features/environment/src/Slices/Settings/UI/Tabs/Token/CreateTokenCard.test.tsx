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

const getClientTypeButton = (clientType: "api" | "compiler") =>
  screen.getByRole("button", { name: words(`settings.tabs.token.clientTypes.${clientType}`) });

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

  test("GIVEN the default form THEN the client types are shown with API selected", () => {
    renderWithProviders(<CreateTokenCard onTokenCreated={vi.fn()} />);

    expect(
      screen.getByRole("group", { name: words("settings.tabs.token.clientTypes") })
    ).toBeVisible();
    expect(getClientTypeButton("api")).toHaveAttribute("aria-pressed", "true");
    expect(getClientTypeButton("compiler")).toHaveAttribute("aria-pressed", "false");
  });

  test("GIVEN compiler is picked instead of API WHEN Create token is clicked THEN a compiler token is created", async () => {
    renderWithProviders(<CreateTokenCard onTokenCreated={vi.fn()} />);

    await userEvent.click(getClientTypeButton("api"));
    await userEvent.click(getClientTypeButton("compiler"));
    await userEvent.click(getCreateButton());

    await waitFor(() => expect(requestBody).toMatchObject({ client_types: ["compiler"] }));
  });

  test("GIVEN no client type is selected THEN an error is shown and Create token is disabled", async () => {
    renderWithProviders(<CreateTokenCard onTokenCreated={vi.fn()} />);

    await userEvent.click(getClientTypeButton("api"));

    expect(screen.getByText(words("settings.tabs.token.clientTypes.required"))).toBeVisible();
    expect(getCreateButton()).toBeDisabled();
  });

  test("GIVEN a token is being created THEN the fields stay enabled and a second click sends no second request", async () => {
    let requestCount = 0;
    let respond: () => void = () => undefined;
    server.use(
      http.post("/api/v2/environment_auth", async () => {
        requestCount += 1;
        await new Promise<void>((resolve) => {
          respond = resolve;
        });

        return HttpResponse.json({ data: CREATED_TOKEN });
      })
    );
    renderWithProviders(<CreateTokenCard onTokenCreated={vi.fn()} />);
    // The loading spinner changes the button's accessible name, so it is looked up once.
    const createButton = getCreateButton();

    await userEvent.click(createButton);
    await waitFor(() => expect(requestCount).toBe(1));

    expect(
      screen.getByRole("combobox", { name: words("settings.tabs.token.expiry") })
    ).toBeEnabled();
    expect(getClientTypeButton("api")).toBeEnabled();
    expect(getClientTypeButton("compiler")).toBeEnabled();

    await userEvent.click(createButton);
    respond();

    expect(
      await screen.findByRole("textbox", { name: words("settings.tabs.token.created.title") })
    ).toHaveValue(CREATED_TOKEN);
    expect(requestCount).toBe(1);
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
