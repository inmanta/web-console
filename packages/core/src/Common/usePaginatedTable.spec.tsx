import { act } from "@testing-library/react";
import { renderHookWithProviders } from "@inmanta/web-console-test-utils/Utils/renderWithProviders";
import { usePaginatedTable } from "./usePaginatedTable";

interface Filter {
  name?: string[];
}

/** Starts the router at `/` with the given search. */
const atUrl = (search = "") => ({ initialEntries: [`/${search}`] });

// ── currentPage auto-reset ───────────────────────────────────────────────────

test("GIVEN usePaginatedTable WHEN mounted with a currentPage cursor in the URL THEN it is kept (issue #7218)", () => {
  const cursor = "start=some_agent";

  const { result } = renderHookWithProviders(
    () => usePaginatedTable<Filter>({ route: "Agents" }),
    atUrl(`?state.Agents.currentPage[0]=${cursor}`)
  );

  expect(result.current.currentPage.value).toBe(cursor);
});

test("GIVEN usePaginatedTable WHEN sort changes THEN currentPage resets to empty", async () => {
  const { result } = renderHookWithProviders(() => usePaginatedTable<Filter>({ route: "Agents" }));

  await act(async () => {
    result.current.setCurrentPage({ kind: "CurrentPage", value: "start=some_agent" });
  });

  await act(async () => {
    result.current.setSort({ name: "name", order: "asc" });
  });

  expect(result.current.currentPage.value).toBe("");
});

test("GIVEN usePaginatedTable WHEN filter changes THEN currentPage resets to empty", async () => {
  const { result } = renderHookWithProviders(() => usePaginatedTable<Filter>({ route: "Agents" }));

  await act(async () => {
    result.current.setCurrentPage({ kind: "CurrentPage", value: "start=some_agent" });
  });

  await act(async () => {
    result.current.setFilter({ name: ["some_agent"] });
  });

  expect(result.current.currentPage.value).toBe("");
});
