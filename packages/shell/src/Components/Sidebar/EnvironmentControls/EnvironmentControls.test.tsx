import { act } from "react";
import { screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { axe } from "jest-axe";
import { HttpResponse, http } from "msw";
import { EnvironmentDetails } from "@inmanta/web-console-test-utils/Data";
import { renderWithProviders } from "@inmanta/web-console-test-utils/Utils/renderWithProviders";
import { setupTestServer } from "@inmanta/web-console-test-utils/Utils/setupTestServer";
import { EnvironmentControls } from "./EnvironmentControls";

const setup = () => renderWithProviders(<EnvironmentControls />, { initialEntries: ["/?env=123"] });

describe("EnvironmentControls", () => {
  const server = setupTestServer();

  beforeAll(() => server.listen());
  afterEach(() => server.resetHandlers());
  afterAll(() => server.close());

  test("GIVEN EnvironmentControls WHEN rendered THEN it should be accessible", async () => {
    server.use(
      http.get("/api/v2/environment/c85c0a64-ed45-4cba-bdc5-703f65a225f7", () => {
        return HttpResponse.json({ data: EnvironmentDetails.a });
      })
    );

    const { container } = setup();

    await act(async () => {
      expect(await axe(container)).toHaveNoViolations();
    });
  });

  test("EnvironmentControls halt the environment when clicked and the environment is running", async () => {
    server.use(
      http.get("/api/v2/environment/c85c0a64-ed45-4cba-bdc5-703f65a225f7", () => {
        return HttpResponse.json({ data: EnvironmentDetails.a });
      }),
      http.post("/api/v2/actions/environment/halt", () => {
        return HttpResponse.json();
      })
    );
    const haltEventSpy = vi.fn();
    document.addEventListener("halt-event", haltEventSpy);

    setup();

    const stopButton = await screen.findByText("STOP");

    expect(stopButton).toBeVisible();

    await userEvent.click(stopButton);

    await userEvent.click(await screen.findByText("Yes"));

    expect(haltEventSpy).toHaveBeenCalledTimes(1);
  });

  test("EnvironmentControls should not trigger backend call when dialog is not confirmed", async () => {
    const requestSpy = vi.fn();

    server.use(
      http.get("/api/v2/environment/c85c0a64-ed45-4cba-bdc5-703f65a225f7", () => {
        return HttpResponse.json({ data: EnvironmentDetails.a });
      }),
      http.post("/api/v2/actions/environment/halt", () => {
        requestSpy();

        return HttpResponse.json();
      })
    );
    setup();
    const stopButton = await screen.findByText("STOP");

    expect(stopButton).toBeVisible();

    await userEvent.click(stopButton);

    await userEvent.click(await screen.findByText("No"));

    expect(requestSpy).not.toHaveBeenCalled();
  });

  test("EnvironmentControls resume the environment when clicked and the environment is halted", async () => {
    server.use(
      http.get("/api/v2/environment/c85c0a64-ed45-4cba-bdc5-703f65a225f7", () => {
        return HttpResponse.json({ data: EnvironmentDetails.halted });
      }),
      http.post("/api/v2/actions/environment/resume", () => {
        return HttpResponse.json();
      })
    );
    const haltEventSpy = vi.fn();
    const resumeEventSpy = vi.fn();
    document.addEventListener("halt-event", haltEventSpy);
    document.addEventListener("resume-event", resumeEventSpy);

    setup();

    expect(await screen.findByText("Operations halted")).toBeVisible();

    const start = await screen.findByText("Resume");

    expect(start).toBeVisible();

    await userEvent.click(start);

    await userEvent.click(await screen.findByText("Yes"));

    expect(haltEventSpy).toHaveBeenCalledTimes(0);
    expect(resumeEventSpy).toHaveBeenCalledTimes(1);
  });

  test("EnvironmentControls should show error message when halt fails", async () => {
    server.use(
      http.get("/api/v2/environment/c85c0a64-ed45-4cba-bdc5-703f65a225f7", () => {
        return HttpResponse.json({ data: EnvironmentDetails.a });
      }),
      http.post("/api/v2/actions/environment/halt", () => {
        return HttpResponse.error();
      })
    );
    const haltEventSpy = vi.fn();
    document.addEventListener("halt-event", haltEventSpy);

    setup();

    const stopButton = await screen.findByText("STOP");

    expect(stopButton).toBeVisible();

    await userEvent.click(stopButton);

    await userEvent.click(await screen.findByText("Yes"));

    expect(haltEventSpy).toHaveBeenCalledTimes(1);
    expect(await screen.findByText("Error")).toBeVisible();
  });

  test("EnvironmentControls should show error message when resume fails", async () => {
    server.use(
      http.get("/api/v2/environment/c85c0a64-ed45-4cba-bdc5-703f65a225f7", () => {
        return HttpResponse.json({ data: { ...EnvironmentDetails.a, halted: true } });
      }),
      http.post("/api/v2/actions/environment/resume", () => {
        return HttpResponse.error();
      })
    );

    const resumeEventSpy = vi.fn();
    document.addEventListener("resume-event", resumeEventSpy);

    setup();

    const startButton = await screen.findByText("Resume");

    expect(startButton).toBeVisible();

    await userEvent.click(startButton);

    await userEvent.click(await screen.findByText("Yes"));

    expect(resumeEventSpy).toHaveBeenCalledTimes(1);
    expect(await screen.findByText("Error")).toBeVisible();
  });
});
