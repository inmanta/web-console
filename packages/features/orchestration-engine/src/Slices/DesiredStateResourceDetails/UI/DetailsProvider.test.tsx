import { act } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { configureAxe } from "jest-axe";
import { http, HttpResponse } from "msw";
import * as VersionedResourceDetails from "@inmanta/web-console-feature-orchestration-engine/Slices/DesiredStateResourceDetails/Test/mockData";
import { MockedDependencyProvider } from "@inmanta/web-console-test-utils";
import { referenceAttributes } from "@inmanta/web-console-test-utils/Data/References";
import { TestMemoryRouter } from "@inmanta/web-console-test-utils/Utils/TestMemoryRouter";
import { testClient } from "@inmanta/web-console-test-utils/Utils/react-query-setup";
import { setupTestServer } from "@inmanta/web-console-test-utils/Utils/setupTestServer";
import { DetailsProvider } from "./DetailsProvider";

const axe = configureAxe({
  rules: {
    // disable landmark rules when testing isolated components.
    region: { enabled: false },
  },
});

function setup() {
  const component = (
    <QueryClientProvider client={testClient}>
      <TestMemoryRouter>
        <MockedDependencyProvider>
          <DetailsProvider version="123" resourceId="abc" />
        </MockedDependencyProvider>
      </TestMemoryRouter>
    </QueryClientProvider>
  );

  return { component };
}

describe("DetailsProvider", () => {
  const server = setupTestServer(
    http.get("/api/v2/desiredstate/123/resource/abc", () => {
      return HttpResponse.json({ data: VersionedResourceDetails.resourceDetails });
    })
  );

  beforeAll(() => {
    server.listen();
  });
  afterEach(() => {
    server.resetHandlers();
    testClient.clear();
  });
  afterAll(() => {
    server.close();
  });

  test("GIVEN DesiredStateResourceDetails page WHEN api returns details THEN shows details", async () => {
    const { component } = setup();

    render(component);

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
    const { component } = setup();

    render(component);

    expect(
      await screen.findByRole("button", { name: /future::std::ComplianceReport/ })
    ).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "JSON" }));

    expect(screen.getByTestId("code-editor-content")).toHaveTextContent("mutators");
  });
});
