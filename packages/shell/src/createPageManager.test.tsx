import { act } from "react";
import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { FeatureModule, PageLoader } from "@inmanta/web-console-core";
import { PrimaryRouteManager } from "@inmanta/web-console-core/Routing/PrimaryRouteManager";
import { stubRoute } from "@inmanta/web-console-test-utils";
import { createPageManager } from "./createPageManager";

const Agents = { route: stubRoute("Agents") };
const Facts = { route: stubRoute("Facts") };

const AgentsPage = () => <div>Agents page</div>;
const FactsPage = () => <div>Facts page</div>;

/**
 * Pages are cached per loader, so every test creates its own loaders.
 */
const setup = ({ preload, factsPage }: { preload?: boolean; factsPage?: PageLoader } = {}) => {
  const loadAgents = vi.fn(() => Promise.resolve(AgentsPage));
  const loadFacts = vi.fn(factsPage ?? (() => Promise.resolve(FactsPage)));
  const feature: FeatureModule = {
    id: "test",
    version: "1.0.0",
    preload,
    routes: [
      { route: Agents.route, page: loadAgents },
      { route: Facts.route, page: loadFacts },
    ],
  };
  const routes = PrimaryRouteManager("", [Agents.route, Facts.route]).getRoutes();

  return {
    loadAgents,
    loadFacts,
    newPageManager: () => createPageManager(routes, [feature]),
  };
};

describe("createPageManager", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  test("GIVEN the registered routes WHEN getting the pages THEN each page lazily renders the page of its feature", async () => {
    const { newPageManager, loadAgents } = setup();
    const pages = newPageManager().getPages();

    expect(pages.map(({ kind, path }) => ({ kind, path }))).toEqual([
      { kind: "Agents", path: "/agents" },
      { kind: "Facts", path: "/facts" },
    ]);
    expect(loadAgents).not.toHaveBeenCalled();

    render(pages[0].element);

    expect(await screen.findByText("Agents page")).toBeVisible();
    expect(loadAgents).toHaveBeenCalledTimes(1);
  });

  test("GIVEN a registered route that no feature declares WHEN getting the pages THEN its element is null", () => {
    const routes = PrimaryRouteManager("", [Facts.route]).getRoutes();
    const pages = createPageManager(routes, []).getPages();

    expect(pages).toHaveLength(1);
    expect(pages[0].element).toBeNull();
  });

  test("GIVEN the page manager is rebuilt WHEN rendering the new page THEN the page is not remounted", async () => {
    const { newPageManager } = setup();
    const [first] = newPageManager().getPages();
    const [second] = newPageManager().getPages();

    const { rerender } = render(first.element);
    const page = await screen.findByText("Agents page");

    rerender(second.element);

    expect(screen.getByText("Agents page")).toBe(page);
  });

  test("GIVEN a page that loads slowly WHEN opening it THEN the loading view only shows after a delay", async () => {
    vi.useFakeTimers();
    const { newPageManager } = setup({ factsPage: () => new Promise(() => {}) });
    const [, facts] = newPageManager().getPages();

    render(facts.element);

    expect(screen.queryByLabelText("LoadingPage")).not.toBeInTheDocument();

    await act(async () => {
      vi.advanceTimersByTime(300);
    });

    expect(screen.getByLabelText("LoadingPage")).toBeInTheDocument();
  });

  test("GIVEN the pages are preloaded WHEN opening a page THEN it renders right away", async () => {
    const { newPageManager, loadAgents, loadFacts } = setup();
    const pageManager = newPageManager();

    pageManager.preloadPages();

    await vi.waitFor(() => {
      expect(loadAgents).toHaveBeenCalledTimes(1);
      expect(loadFacts).toHaveBeenCalledTimes(1);
    });
    await act(async () => {});

    render(pageManager.getPages()[1].element);

    expect(screen.getByText("Facts page")).toBeVisible();
    expect(loadFacts).toHaveBeenCalledTimes(1);
  });

  test("GIVEN a feature that is not preloaded WHEN preloading the pages THEN its pages are not fetched", async () => {
    vi.useFakeTimers();
    const { newPageManager, loadAgents, loadFacts } = setup({ preload: false });

    newPageManager().preloadPages();

    await act(async () => {
      await vi.runAllTimersAsync();
    });

    expect(loadAgents).not.toHaveBeenCalled();
    expect(loadFacts).not.toHaveBeenCalled();
  });

  describe("GIVEN a page that fails to open", () => {
    const reload = vi.fn();

    beforeEach(() => {
      vi.stubGlobal("location", { ...globalThis.location, reload });
      // React logs the errors it catches.
      vi.spyOn(console, "error").mockImplementation(() => {});
    });

    afterEach(() => {
      sessionStorage.clear();
      reload.mockReset();
      vi.unstubAllGlobals();
      vi.restoreAllMocks();
    });

    test("WHEN the app has not reloaded yet THEN it reloads once and keeps the loading view", async () => {
      const { newPageManager } = setup({
        factsPage: () => Promise.reject(new Error("Failed to fetch")),
      });
      const [, facts] = newPageManager().getPages();

      render(facts.element);

      await vi.waitFor(() => expect(reload).toHaveBeenCalledTimes(1));
      expect(screen.queryByLabelText("PageError")).not.toBeInTheDocument();
    });

    test("WHEN the app already reloaded THEN the error is shown in place of the page and retrying opens it", async () => {
      sessionStorage.setItem("inmanta_page_load_reload", "true");
      const factsPage = vi
        .fn<PageLoader>()
        .mockRejectedValueOnce(new Error("Failed to fetch"))
        .mockResolvedValue(FactsPage);
      const { newPageManager } = setup({ factsPage });
      const [, facts] = newPageManager().getPages();

      render(facts.element);

      expect(await screen.findByLabelText("PageError")).toHaveTextContent("Failed to fetch");
      expect(reload).not.toHaveBeenCalled();

      await userEvent.click(screen.getByRole("button", { name: "Retry" }));

      expect(await screen.findByText("Facts page")).toBeVisible();
      expect(factsPage).toHaveBeenCalledTimes(2);
      expect(sessionStorage.getItem("inmanta_page_load_reload")).toBeNull();
    });
  });

  test("GIVEN preloading is stopped WHEN the browser is idle THEN no pages are fetched", async () => {
    vi.useFakeTimers();
    const { newPageManager, loadAgents, loadFacts } = setup();

    const stop = newPageManager().preloadPages();

    stop();

    await act(async () => {
      await vi.runAllTimersAsync();
    });

    expect(loadAgents).not.toHaveBeenCalled();
    expect(loadFacts).not.toHaveBeenCalled();
  });
});
