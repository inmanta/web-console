import { act } from "react";
import { screen } from "@testing-library/react";
import { configureAxe } from "jest-axe";
import { http, HttpResponse } from "msw";
import { REFETCH_INTERVAL } from "@inmanta/web-console-core/Queries/Helpers";
import * as Mock from "@inmanta/web-console-feature-orchestration-engine/Slices/CompileDetails/Test/mockData";
import { renderWithProviders } from "@inmanta/web-console-test-utils/Utils/renderWithProviders";
import { setupTestServer } from "@inmanta/web-console-test-utils/Utils/setupTestServer";
import { CompileDetails } from "./CompileDetails";
import { getDuration } from "./CompileStageReportTable";

const axe = configureAxe({
  rules: {
    // disable landmark rules when testing isolated components.
    region: { enabled: false },
  },
});

const server = setupTestServer();

describe("CompileDetails", () => {
  beforeAll(() => server.listen());
  afterEach(() => {
    server.resetHandlers();
    vi.useRealTimers();
  });
  afterAll(() => server.close());

  test("CompileDetailsView shows failed view", async () => {
    server.use(
      http.get("api/v2/compilereport/123", () => {
        return HttpResponse.json(
          {
            message: "error",
          },
          {
            status: 500,
          }
        );
      })
    );
    renderWithProviders(<CompileDetails id="123" />);

    expect(screen.getByRole("region", { name: "CompileDetailsView-Loading" })).toBeInTheDocument();

    expect(
      await screen.findByRole("region", { name: "CompileDetailsView-Error" })
    ).toBeInTheDocument();
  });

  test("CompileDetailsView shows completed table with success: true", async () => {
    server.use(
      http.get("api/v2/compilereport/123", () => {
        return HttpResponse.json({ data: Mock.compileDetails });
      })
    );
    renderWithProviders(<CompileDetails id="123" />);

    expect(
      await screen.findByRole("region", { name: "CompileDetailsView-Loading" })
    ).toBeInTheDocument();

    expect(
      await screen.findByRole("generic", {
        name: "CompileDetailsView-Success",
      })
    ).toBeInTheDocument();
    expect(await screen.findAllByLabelText("done-state")).toHaveLength(3);

    await act(async () => {
      const results = await axe(document.body);

      expect(results).toHaveNoViolations();
    });
  });

  test("CompileDetailsView shows completed table with success: false, error indication should appear", async () => {
    server.use(
      http.get("api/v2/compilereport/123", () => {
        return HttpResponse.json({ data: Mock.failedCompileDetails });
      })
    );
    renderWithProviders(<CompileDetails id="123" />);

    expect(
      await screen.findByRole("generic", {
        name: "CompileDetailsView-Success",
      })
    ).toBeInTheDocument();

    expect(await screen.findByLabelText("error-state")).toBeInTheDocument();

    await act(async () => {
      const results = await axe(document.body);

      expect(results).toHaveNoViolations();
    });
  });

  test("CompileDetailsView keeps polling while the compile is running, and stops once it has completed", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    let requests = 0;

    server.use(
      http.get("api/v2/compilereport/123", () => {
        requests++;

        return HttpResponse.json({
          data: requests === 1 ? { ...Mock.compileDetails, completed: null } : Mock.compileDetails,
        });
      })
    );
    renderWithProviders(<CompileDetails id="123" />);

    expect(
      await screen.findByRole("generic", { name: "CompileDetailsView-Success" })
    ).toBeInTheDocument();
    expect(requests).toBe(1);

    await act(() => vi.advanceTimersByTimeAsync(REFETCH_INTERVAL));
    expect(requests).toBe(2);

    await act(() => vi.advanceTimersByTimeAsync(REFETCH_INTERVAL * 3));
    expect(requests).toBe(2);
  });

  test("getDuration calculates duration correctly", () => {
    const started = "2023-01-01T10:00:00.000Z";
    const completed = "2023-01-01T10:00:30.000Z";

    expect(getDuration(started, completed)).toBe("30");

    const now = new Date("2023-01-01T10:00:45.000Z");
    vi.useFakeTimers();
    vi.setSystemTime(now);
    expect(getDuration(started)).toBe("45");
    vi.useRealTimers();

    const startedRecent = "2023-01-01T10:00:00.000Z";
    const completedRecent = "2023-01-01T10:00:00.500Z";
    expect(getDuration(startedRecent, completedRecent)).toBe("0");
  });
});
