import React from "react";
import { render, screen } from "@testing-library/react";
import { getFeatureRoutes } from "@inmanta/web-console-core";
import { Resource, Sort } from "@inmanta/web-console-core";
import { DependencyProvider } from "@inmanta/web-console-core/Dependency";
import * as wordsModule from "@inmanta/web-console-core/I18n/Words";
import { PrimaryRouteManager } from "@inmanta/web-console-core/Routing/PrimaryRouteManager";
import { resourceManagerFeature } from "@inmanta/web-console-feature-resource-manager";
import { TestMemoryRouter } from "@inmanta/web-console-test-utils/Utils/TestMemoryRouter";
import { ResourcesTable } from "./ResourcesTable";
import { createResourcesTablePresenter } from "./ResourcesTablePresenter";
import { ResourceRow } from "./ResourcesTableRow";

const routeManager = PrimaryRouteManager("", getFeatureRoutes([resourceManagerFeature]));

function makeRow(id: string): ResourceRow {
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
  };
}

const tablePresenter = createResourcesTablePresenter();

const defaultSort: Sort.Sort<Resource.SortKey>[] = [{ name: "resource_type", order: "asc" }];

function Wrapper({ children }: { children: React.ReactNode }) {
  return (
    <TestMemoryRouter initialEntries={["/"]}>
      <DependencyProvider dependencies={{ routeManager }}>{children}</DependencyProvider>
    </TestMemoryRouter>
  );
}

describe("ResourcesTable", () => {
  it("renders each row on initial mount", () => {
    const rows = [makeRow("a"), makeRow("b"), makeRow("c")];

    render(
      <Wrapper>
        <ResourcesTable
          tablePresenter={tablePresenter}
          rows={rows}
          sort={defaultSort}
          setSort={vi.fn()}
        />
      </Wrapper>
    );

    expect(screen.getByText("/tmp/a")).toBeInTheDocument();
    expect(screen.getByText("/tmp/b")).toBeInTheDocument();
    expect(screen.getByText("/tmp/c")).toBeInTheDocument();
  });

  it("skips re-renders when rows and sort references are stable", () => {
    const rows = [makeRow("a"), makeRow("b")];
    const setSort = vi.fn();
    const wordsSpy = vi.spyOn(wordsModule, "words");

    const { rerender } = render(
      <Wrapper>
        <ResourcesTable
          tablePresenter={tablePresenter}
          rows={rows}
          sort={defaultSort}
          setSort={setSort}
        />
      </Wrapper>
    );
    wordsSpy.mockClear();

    rerender(
      <Wrapper>
        <ResourcesTable
          tablePresenter={tablePresenter}
          rows={rows}
          sort={defaultSort}
          setSort={setSort}
        />
      </Wrapper>
    );

    expect(wordsSpy).not.toHaveBeenCalled();
    wordsSpy.mockRestore();
  });

  it("shows updated rows when the rows array reference changes", () => {
    const setSort = vi.fn();

    const { rerender } = render(
      <Wrapper>
        <ResourcesTable
          tablePresenter={tablePresenter}
          rows={[makeRow("a")]}
          sort={defaultSort}
          setSort={setSort}
        />
      </Wrapper>
    );

    expect(screen.queryByText("/tmp/b")).not.toBeInTheDocument();

    rerender(
      <Wrapper>
        <ResourcesTable
          tablePresenter={tablePresenter}
          rows={[makeRow("a"), makeRow("b")]}
          sort={defaultSort}
          setSort={setSort}
        />
      </Wrapper>
    );

    expect(screen.getByText("/tmp/b")).toBeInTheDocument();
  });
});
