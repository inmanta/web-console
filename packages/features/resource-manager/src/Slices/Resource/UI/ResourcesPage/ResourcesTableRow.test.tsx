import React from "react";
import { render } from "@testing-library/react";
import { getFeatureRoutes } from "@inmanta/web-console-core";
import { DependencyProvider } from "@inmanta/web-console-core/Dependency";
import * as wordsModule from "@inmanta/web-console-core/I18n/Words";
import { PrimaryRouteManager } from "@inmanta/web-console-core/Routing/PrimaryRouteManager";
import { resourceManagerFeature } from "@inmanta/web-console-feature-resource-manager";
import { TestMemoryRouter } from "@inmanta/web-console-test-utils/Utils/TestMemoryRouter";
import { ResourceRow, ResourcesTableRow } from "./ResourcesTableRow";

const routeManager = PrimaryRouteManager("", getFeatureRoutes([resourceManagerFeature]));

function makeRow(id: string, overrides: Partial<ResourceRow> = {}): ResourceRow {
  return {
    id,
    type: "std::File",
    agent: "agent1",
    value: `/tmp/${id}`,
    requiresLength: 0,
    status: {
      isDeploying: false,
      isOrphan: false,
      lastHandlerRun: "SUCCESSFUL",
      compliance: "COMPLIANT",
      blocked: "NOT_BLOCKED",
    },
    ...overrides,
  };
}

function Wrapper({ children }: { children: React.ReactNode }) {
  return (
    <TestMemoryRouter initialEntries={["/"]}>
      <DependencyProvider dependencies={{ routeManager }}>{children}</DependencyProvider>
    </TestMemoryRouter>
  );
}

describe("ResourcesTableRow — re-render prevention", () => {
  let wordsSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    wordsSpy = vi.spyOn(wordsModule, "words");
  });

  afterEach(() => {
    wordsSpy.mockRestore();
  });

  it("does not re-render when the parent re-renders with the same row reference", () => {
    const row = makeRow("1");

    function Parent({ version: _version }: { version: number }) {
      return (
        <Wrapper>
          <ResourcesTableRow row={row} />
        </Wrapper>
      );
    }

    const { rerender } = render(<Parent version={1} />);
    wordsSpy.mockClear();

    rerender(<Parent version={2} />);

    expect(wordsSpy).not.toHaveBeenCalled();
  });

  it("re-renders when the row object reference changes", () => {
    function Parent({ row }: { row: ResourceRow }) {
      return (
        <Wrapper>
          <ResourcesTableRow row={row} />
        </Wrapper>
      );
    }

    const { rerender } = render(<Parent row={makeRow("1")} />);
    wordsSpy.mockClear();

    rerender(<Parent row={makeRow("1", { type: "std::Directory" })} />);

    expect(wordsSpy).toHaveBeenCalled();
  });
});
