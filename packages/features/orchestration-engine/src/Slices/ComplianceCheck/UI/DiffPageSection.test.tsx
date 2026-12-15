import { screen, waitFor } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { delay, HttpResponse, http } from "msw";
import { Diff, DryRun, words, getFeatureRoutes } from "@inmanta/web-console-core";
import { orchestrationEngineFeature } from "@inmanta/web-console-feature-orchestration-engine";
import {
  findResourceListRows,
  getResourceListRows,
} from "@inmanta/web-console-feature-orchestration-engine/Components/DiffWizard/Test/resourceListQueries";
import { mockResourceListViewport } from "@inmanta/web-console-feature-orchestration-engine/Components/DiffWizard/Test/resourceListViewport";
import * as Mock from "@inmanta/web-console-feature-orchestration-engine/Slices/ComplianceCheck/Test/mockData";
import * as DesiredStateMock from "@inmanta/web-console-test-utils/Data/desiredStateVersions";
import { renderWithProviders } from "@inmanta/web-console-test-utils/Utils/renderWithProviders";
import { setupTestServer } from "@inmanta/web-console-test-utils/Utils/setupTestServer";
import { View } from "./Page";

const resourcesShownByDefault = Mock.reportResponse.data.diff.filter((resource) =>
  Diff.defaultStatuses.includes(resource.status)
);

// Two reports on the whole model version, with their own resource counts and diffs, so the one on
// screen can't be mistaken for the other.
const newestReport: DryRun = Mock.dryRunWithoutContext;
const olderReport: DryRun = {
  ...Mock.dryRunWithoutContext,
  id: "6f1c0e52-2b7e-4d55-9a3c-2f0f2f8a4b11",
  date: "2022-02-08T10:00:00.000000",
  total: 7,
};
const olderReportResources = resourcesShownByDefault.slice(0, 2);

/**
 * The scope card of the report on screen.
 */
const getScope = () =>
  screen.getByRole("region", { name: words("desiredState.complianceCheck.scope.title") });

/**
 * The text the scope card shows for the resource count of a report on the whole model version.
 */
const getResourceCountText = (report: DryRun) =>
  `${Number(report.total)} ${words("desiredState.complianceCheck.scope.resources")(Number(report.total))}`;

/**
 * Selects the older report in the report picker, once the newest report's diff shows.
 */
const selectOlderReport = async () => {
  await findResourceListRows();
  await userEvent.click(screen.getByRole("button", { name: "ReportListSelect" }));
  await userEvent.click(screen.getAllByRole("option")[1]);
};

describe("ComplianceCheck DiffPageSection", () => {
  const server = setupTestServer(
    http.get("/api/v2/dryrun/123", () => HttpResponse.json({ data: [newestReport, olderReport] })),
    http.get("/api/v2/desiredstate", () =>
      HttpResponse.json({
        data: [{ ...DesiredStateMock.response.data[0], version: Number(newestReport.model) }],
      })
    ),
    http.get(`/api/v2/dryrun/123/${newestReport.id}`, () =>
      HttpResponse.json({ data: { ...Mock.reportResponse.data, summary: newestReport } })
    )
  );

  beforeAll(() => server.listen());
  beforeEach(() => mockResourceListViewport());
  afterEach(() => server.resetHandlers());
  afterAll(() => server.close());

  const setup = () =>
    renderWithProviders(<View version="123" />, {
      initialEntries: ["/?env=aaa"],
      features: [orchestrationEngineFeature],
      routes: getFeatureRoutes([orchestrationEngineFeature]),
    });

  test("GIVEN a report is shown WHEN another report is selected and loads fast THEN the previous report stays, scope included, until the new one replaces it, without loading placeholders", async () => {
    server.use(
      http.get(`/api/v2/dryrun/123/${olderReport.id}`, async () => {
        await delay(100);

        return HttpResponse.json({ data: { summary: olderReport, diff: olderReportResources } });
      })
    );
    setup();

    await selectOlderReport();

    expect(getResourceListRows()).toHaveLength(resourcesShownByDefault.length);
    expect(getScope()).toHaveTextContent(getResourceCountText(newestReport));
    expect(
      screen.queryByText(words("desiredState.complianceCheck.progress.loading"))
    ).not.toBeInTheDocument();
    expect(
      screen.queryByText(words("desiredState.compare.loading.resources"))
    ).not.toBeInTheDocument();

    await waitFor(() => expect(getResourceListRows()).toHaveLength(olderReportResources.length));
    expect(getScope()).toHaveTextContent(getResourceCountText(olderReport));
    expect(
      screen.queryByText(words("desiredState.compare.loading.resources"))
    ).not.toBeInTheDocument();
  });

  test("GIVEN a report is shown WHEN another report is selected and takes a while to load THEN the selected report's scope shows, with its progress and diff loading", async () => {
    server.use(
      http.get(`/api/v2/dryrun/123/${olderReport.id}`, async () => {
        await delay("infinite");
      })
    );
    setup();

    await selectOlderReport();

    expect(
      await screen.findByText(words("desiredState.compare.loading.resources"))
    ).toBeInTheDocument();
    expect(screen.queryByRole("row", { selected: true })).not.toBeInTheDocument();
    expect(getScope()).toHaveTextContent(getResourceCountText(olderReport));
    expect(
      screen.getByText(words("desiredState.complianceCheck.progress.loading"))
    ).toBeInTheDocument();
  });
});
