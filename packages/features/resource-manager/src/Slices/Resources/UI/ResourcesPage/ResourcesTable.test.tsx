import React from "react";
import { screen } from "@testing-library/react";
import { Resource, Sort } from "@inmanta/web-console-core";
import * as wordsModule from "@inmanta/web-console-core/I18n/Words";
import { resourceManagerFeature } from "@inmanta/web-console-feature-resource-manager";
import { renderWithProviders } from "@inmanta/web-console-test-utils/Utils/renderWithProviders";
import { ResourcesTable } from "./ResourcesTable";

function makeResource(id: string): Resource.Resource {
  return {
    resourceId: id,
    resourceType: "std::File",
    agent: "agent1",
    resourceIdValue: `/tmp/${id}`,
    requiresLength: 0,
    state: {
      isDeploying: false,
      isOrphan: false,
      lastHandlerRun: "SUCCESSFUL",
      compliance: "COMPLIANT",
      blocked: "NOT_BLOCKED",
    },
  };
}

const defaultSort: Sort.Sort<Resource.SortKey>[] = [{ name: "resource_type", order: "asc" }];

const renderTable = (ui: React.ReactElement) =>
  renderWithProviders(ui, { features: [resourceManagerFeature], initialEntries: ["/"] });

describe("ResourcesTable", () => {
  it("renders each resource on initial mount", () => {
    const resources = [makeResource("a"), makeResource("b"), makeResource("c")];

    renderTable(<ResourcesTable resources={resources} sort={defaultSort} setSort={vi.fn()} />);

    expect(screen.getByText("/tmp/a")).toBeInTheDocument();
    expect(screen.getByText("/tmp/b")).toBeInTheDocument();
    expect(screen.getByText("/tmp/c")).toBeInTheDocument();
  });

  it("skips re-renders when resources and sort references are stable", () => {
    const resources = [makeResource("a"), makeResource("b")];
    const setSort = vi.fn();
    const wordsSpy = vi.spyOn(wordsModule, "words");

    const { rerender } = renderTable(
      <ResourcesTable resources={resources} sort={defaultSort} setSort={setSort} />
    );
    wordsSpy.mockClear();

    rerender(<ResourcesTable resources={resources} sort={defaultSort} setSort={setSort} />);

    expect(wordsSpy).not.toHaveBeenCalled();
    wordsSpy.mockRestore();
  });

  it("shows updated resources when the resources array reference changes", () => {
    const setSort = vi.fn();

    const { rerender } = renderTable(
      <ResourcesTable resources={[makeResource("a")]} sort={defaultSort} setSort={setSort} />
    );

    expect(screen.queryByText("/tmp/b")).not.toBeInTheDocument();

    rerender(
      <ResourcesTable
        resources={[makeResource("a"), makeResource("b")]}
        sort={defaultSort}
        setSort={setSort}
      />
    );

    expect(screen.getByText("/tmp/b")).toBeInTheDocument();
  });
});
