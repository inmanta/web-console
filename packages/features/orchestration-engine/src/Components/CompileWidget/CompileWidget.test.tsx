import { screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { words } from "@inmanta/web-console-core";
import { EnvironmentDetails } from "@inmanta/web-console-test-utils";
import { renderWithProviders } from "@inmanta/web-console-test-utils/Utils/renderWithProviders";
import { setupTestServer } from "@inmanta/web-console-test-utils/Utils/setupTestServer";
import { CompileWidget } from "./CompileWidget";

function setup({ serverCompileEnabled = true } = {}) {
  const afterTrigger = vi.fn();

  renderWithProviders(<CompileWidget afterTrigger={afterTrigger} />, {
    env: {
      ...EnvironmentDetails.env,
      settings: { ...EnvironmentDetails.env.settings, server_compile: serverCompileEnabled },
    },
  });

  return { afterTrigger };
}
const server = setupTestServer(
  http.post("/api/v1/notify/c85c0a64-ed45-4cba-bdc5-703f65a225f7", async () => {
    return HttpResponse.json({});
  })
);

describe("CompileWidget", () => {
  beforeAll(() => server.listen());
  afterAll(() => {
    server.close();
    vi.clearAllMocks();
  });

  test("GIVEN CompileButton WHEN clicked THEN triggers recompile", async () => {
    const { afterTrigger } = setup();

    const button = screen.getByRole("button", {
      name: "RecompileButton",
    });

    await userEvent.click(button);

    const toast = await screen.findByTestId("info-message");

    expect(toast).toBeVisible();
    expect(toast).toHaveTextContent(words("common.compileWidget.toast")(false, false));
    expect(afterTrigger).toHaveBeenCalled();

    expect(button).toBeEnabled();
  });

  test("GIVEN CompileButton WHEN clicked on toggle and clicked on Update & Recompile option THEN triggers recompile with update", async () => {
    const { afterTrigger } = setup();

    const widget = screen.getByRole("button", { name: "RecompileButton" });

    expect(widget).toBeVisible();

    const toggle = screen.getByRole("button", {
      name: "Toggle",
    });

    expect(toggle).toBeEnabled();

    await userEvent.click(toggle);

    const button = screen.getByRole("menuitem", {
      name: "UpdateAndRecompileButton",
    });

    await userEvent.click(button);

    const toast = await screen.findByTestId("info-message");

    expect(toast).toBeVisible();
    expect(toast).toHaveTextContent(words("common.compileWidget.toast")(true, false));

    expect(afterTrigger).toHaveBeenCalled();
  });

  test("GIVEN CompileButton WHEN clicked on toggle and clicked on Cleanup & Recompile option THEN triggers recompile with reinstall", async () => {
    const { afterTrigger } = setup();

    const widget = screen.getByRole("button", { name: "RecompileButton" });

    expect(widget).toBeVisible();

    const toggle = screen.getByRole("button", {
      name: "Toggle",
    });

    expect(toggle).toBeEnabled();

    await userEvent.click(toggle);

    const button = screen.getByRole("menuitem", {
      name: "CleanupAndRecompileButton",
    });

    await userEvent.click(button);

    const toast = await screen.findByTestId("info-message");

    expect(toast).toBeVisible();
    expect(toast).toHaveTextContent(words("common.compileWidget.toast")(false, true));

    expect(afterTrigger).toHaveBeenCalled();
  });

  test("GIVEN CompileButton WHEN recompile clicked THEN toast appears", async () => {
    setup();

    const button = screen.getByRole("button", { name: "RecompileButton" });

    await userEvent.click(button);

    expect(screen.queryByTestId("info-message")).toBeInTheDocument();

    expect(button).toBeEnabled();
  });

  test("GIVEN CompileButton WHEN environmentSetting server_compile is disabled THEN button is disabled", async () => {
    setup({
      serverCompileEnabled: false,
    });

    const button = screen.getByRole("button", { name: "RecompileButton" });

    expect(button).toBeDisabled();
  });

  test("GIVEN CompileButton WHEN recompile fails THEN error message is shown", async () => {
    server.use(
      http.post("/api/v1/notify/c85c0a64-ed45-4cba-bdc5-703f65a225f7", async () => {
        return HttpResponse.error();
      })
    );

    setup();

    const button = screen.getByRole("button", { name: "RecompileButton" });

    await userEvent.click(button);

    const errorMessage = await screen.findByTestId("error-message");

    expect(errorMessage).toBeVisible();
    expect(errorMessage).toHaveTextContent("Error");
  });
});
