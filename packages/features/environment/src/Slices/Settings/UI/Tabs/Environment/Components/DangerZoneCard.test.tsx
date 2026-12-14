import { useLocation } from "react-router";
import { screen, waitFor, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { words } from "@inmanta/web-console-core";
import { EnvironmentPreview } from "@inmanta/web-console-core/Queries/Slices/Environment";
import { environmentFeature } from "@inmanta/web-console-feature-environment";
import {
  Environment,
  EnvironmentDetails,
  EnvironmentSettings,
} from "@inmanta/web-console-test-utils";
import { renderWithProviders } from "@inmanta/web-console-test-utils/Utils/renderWithProviders";
import { setupTestServer } from "@inmanta/web-console-test-utils/Utils/setupTestServer";
import { DangerZoneAction } from "../types";
import { DangerZoneCard } from "./DangerZoneCard";

/**
 * Renders the current router location so navigation triggered by the component under test can be
 * asserted (pathname and search are exposed separately to keep assertions precise).
 */
const LocationView = () => {
  const location = useLocation();

  return (
    <>
      <div data-testid="location-pathname">{location.pathname}</div>
      <div data-testid="location-search">{location.search}</div>
    </>
  );
};

function setup(
  protectedEnvironment: boolean = false,
  allEnvironments: EnvironmentPreview[] = [],
  environment: { id: string; name: string } = Environment.env
) {
  renderWithProviders(
    <>
      <DangerZoneCard environment={environment} />
      <LocationView />
    </>,
    {
      initialEntries: [`/?env=${environment.id}`],
      features: [environmentFeature],
      env: {
        ...EnvironmentDetails.env,
        settings: {
          ...EnvironmentDetails.env.settings,
          protected_environment: protectedEnvironment,
        },
      },
      allEnvironments,
    }
  );
}

const findActionButton = (action: DangerZoneAction) =>
  screen.findByRole("button", { name: words(`settings.environment.dangerZone.${action}.action`) });

/**
 * Opens the confirmation dialog of an action and returns its name input and confirm button.
 */
const openConfirmation = async (action: DangerZoneAction) => {
  await userEvent.click(await findActionButton(action));

  const dialog = screen.getByRole("dialog");

  return {
    dialog,
    input: within(dialog).getByRole<HTMLInputElement>("textbox"),
    confirmButton: within(dialog).getByRole("button", {
      name: words(`settings.environment.dangerZone.${action}.confirm.action`),
    }),
  };
};

describe("DangerZoneCard", () => {
  const server = setupTestServer(
    http.get("/api/v2/environment_settings", () =>
      HttpResponse.json({ data: EnvironmentSettings.base })
    )
  );

  beforeAll(() => server.listen());
  afterEach(() => server.resetHandlers());
  afterAll(() => server.close());

  test("GIVEN the delete dialog THEN it names the environment, and delete stays disabled until the name is typed", async () => {
    setup();

    const { dialog, input, confirmButton } = await openConfirmation("delete");

    expect(
      within(dialog).getByRole("heading", {
        name: words("settings.environment.dangerZone.delete.confirm.title")(Environment.env.name),
      })
    ).toBeVisible();
    expect(input).toHaveFocus();
    expect(confirmButton).toBeDisabled();

    await userEvent.type(input, "wrong");

    expect(confirmButton).toBeDisabled();

    await userEvent.clear(input);
    await userEvent.type(input, Environment.env.name);

    expect(confirmButton).toBeEnabled();
  });

  test("GIVEN the delete dialog WHEN the name is typed and delete pressed THEN deletes the environment", async () => {
    let counter = 0;
    server.use(
      http.delete("/api/v2/environment/env", () => {
        counter++;

        return HttpResponse.json();
      })
    );
    setup();

    const { input, confirmButton } = await openConfirmation("delete");

    await userEvent.type(input, Environment.env.name);
    await userEvent.click(confirmButton);

    expect(counter).toBe(1);
  });

  test("GIVEN delete executed WHEN other environments remain THEN navigates directly to a surviving env", async () => {
    const { previewA, previewB } = Environment;

    server.use(http.delete(`/api/v2/environment/${previewA.id}`, () => HttpResponse.json()));
    // Delete previewA while previewB survives; previewA must be filtered out of the navigation target.
    setup(false, [previewA, previewB], previewA);

    const { input, confirmButton } = await openConfirmation("delete");

    await userEvent.type(input, previewA.name);
    await userEvent.click(confirmButton);

    await waitFor(() =>
      expect(screen.getByTestId("location-search")).toHaveTextContent(`?env=${previewB.id}`)
    );
    expect(screen.getByTestId("location-pathname")).toHaveTextContent("/dashboard");
  });

  test("GIVEN delete executed WHEN no environments remain THEN falls back to the home redirect", async () => {
    const { previewA } = Environment;

    server.use(http.delete(`/api/v2/environment/${previewA.id}`, () => HttpResponse.json()));
    // previewA is the only environment, so `remaining` is empty and we defer to the Provider (redirectToHome)
    setup(false, [previewA], previewA);

    const { input, confirmButton } = await openConfirmation("delete");

    await userEvent.type(input, previewA.name);
    await userEvent.click(confirmButton);

    await waitFor(() =>
      expect(screen.getByTestId("location-pathname")).toHaveTextContent("/dashboard")
    );
    // No surviving env to select, so the current search is preserved rather than pointing at one.
    expect(screen.getByTestId("location-search")).toHaveTextContent(`?env=${previewA.id}`);
  });

  test("GIVEN the delete dialog WHEN delete fails THEN shows the error", async () => {
    server.use(
      http.delete("/api/v2/environment/env", () =>
        HttpResponse.json({ message: "error message" }, { status: 400 })
      )
    );
    setup();

    const { input, confirmButton } = await openConfirmation("delete");

    await userEvent.type(input, Environment.env.name);
    await userEvent.click(confirmButton);

    const errorAlert = await screen.findByTestId("ErrorAlert");

    expect(within(errorAlert).getByText("error message")).toBeVisible();
  });

  test("GIVEN the clear dialog WHEN the name is typed and clear pressed THEN clears the environment", async () => {
    let counter = 0;
    server.use(
      http.delete("/api/v2/decommission/env", () => {
        counter++;

        return HttpResponse.json();
      })
    );
    setup();

    const { dialog, input, confirmButton } = await openConfirmation("clear");

    expect(
      within(dialog).getByRole("heading", {
        name: words("settings.environment.dangerZone.clear.confirm.title")(Environment.env.name),
      })
    ).toBeVisible();

    await userEvent.type(input, Environment.env.name);
    await userEvent.click(confirmButton);

    expect(counter).toBe(1);
  });

  test("GIVEN an unprotected environment THEN clear and delete are enabled, without the protection callout", async () => {
    setup();

    expect(await findActionButton("clear")).toBeEnabled();
    expect(await findActionButton("delete")).toBeEnabled();
    expect(
      screen.queryByText(words("settings.environment.dangerZone.protected"))
    ).not.toBeInTheDocument();
  });

  test("GIVEN a protected environment THEN clear and delete are disabled, with a callout that links to the protection settings", async () => {
    setup(true);

    expect(await findActionButton("clear")).toBeDisabled();
    expect(await findActionButton("delete")).toBeDisabled();
    expect(screen.getByText(words("settings.environment.dangerZone.protected"))).toBeVisible();
    expect(
      screen.getByRole("link", {
        name: words("settings.environment.dangerZone.protectionSettings"),
      })
    ).toBeVisible();
  });
});
