import { act } from "react";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { configureAxe } from "jest-axe";
import { http, HttpResponse } from "msw";
import * as VersionedResourceDetails from "@inmanta/web-console-feature-orchestration-engine/Slices/DesiredStateResourceDetails/Test/mockData";
import { referenceAttributes } from "@inmanta/web-console-test-utils/Data/References";
import { renderWithProviders } from "@inmanta/web-console-test-utils/Utils/renderWithProviders";
import { setupTestServer } from "@inmanta/web-console-test-utils/Utils/setupTestServer";
import { DetailsProvider } from "./DetailsProvider";

const axe = configureAxe({
  rules: {
    // disable landmark rules when testing isolated components.
    region: { enabled: false },
  },
});

describe("DetailsProvider", () => {
  const server = setupTestServer(
    http.get("/api/v2/desiredstate/123/resource/abc", () => {
      return HttpResponse.json({ data: VersionedResourceDetails.resourceDetails });
    })
  );

  beforeAll(() => {
    server.listen();
  });
  afterEach(() => server.resetHandlers());
  afterAll(() => {
    server.close();
  });

  test("GIVEN DesiredStateResourceDetails page WHEN api returns details THEN shows details", async () => {
    renderWithProviders(<DetailsProvider version="123" resourceId="abc" />);

    expect(await screen.findByRole("generic", { name: "ResourceDetails-Success" })).toBeVisible();
    expect(screen.getByText("requires")).toBeVisible();

    await act(async () => {
      const results = await axe(document.body);

      expect(results).toHaveNoViolations();
    });
  });

  test("GIVEN DesiredStateResourceDetails page WHEN the resource has references THEN they are rendered and the JSON view shows the raw mutators", async () => {
    server.use(
      http.get("/api/v2/desiredstate/123/resource/abc", () => {
        return HttpResponse.json({
          data: { ...VersionedResourceDetails.resourceDetails, attributes: referenceAttributes },
        });
      })
    );
    renderWithProviders(<DetailsProvider version="123" resourceId="abc" />);

    expect(
      await screen.findByRole("button", { name: /future::std::ComplianceReport/ })
    ).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "JSON" }));

    expect(screen.getByTestId("code-editor-content")).toHaveTextContent("mutators");
  });
});
