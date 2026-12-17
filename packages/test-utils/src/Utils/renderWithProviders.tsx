import React from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { render, renderHook, RenderHookResult, RenderResult } from "@testing-library/react";
import {
  MockedDependencyProvider,
  MockedDependencyProviderProps,
} from "@inmanta/web-console-test-utils/Inject";
import { TestMemoryRouter } from "./TestMemoryRouter";
import { testClient } from "./react-query-setup";

/** The options of `renderWithProviders`: the url to start at, and `MockedDependencyProvider`'s props. */
export interface RenderWithProvidersOptions extends MockedDependencyProviderProps {
  /**
   * The history of the router; the last entry is the current url. Defaults to `/?env=aaa`.
   */
  initialEntries?: string[];
}

/**
 * The providers of the app: the shared `testClient`, a `TestMemoryRouter` and the
 * `MockedDependencyProvider`, set up with the given options.
 */
const createProviders =
  ({
    initialEntries,
    ...dependencies
  }: RenderWithProvidersOptions): React.FC<React.PropsWithChildren> =>
  ({ children }) => (
    <QueryClientProvider client={testClient}>
      <TestMemoryRouter initialEntries={initialEntries}>
        <MockedDependencyProvider {...dependencies}>{children}</MockedDependencyProvider>
      </TestMemoryRouter>
    </QueryClientProvider>
  );

/**
 * Renders a component inside the providers of the app: the shared `testClient`, a
 * `TestMemoryRouter` and the `MockedDependencyProvider`.
 *
 * @example
 * renderWithProviders(<Page />, { features: [lsmFeature], initialEntries: ["/?env=aaa&state=up"] });
 */
export function renderWithProviders(
  ui: React.ReactNode,
  options: RenderWithProvidersOptions = {}
): RenderResult {
  return render(ui, { wrapper: createProviders(options) });
}

/** The options of `renderHookWithProviders`: those of `renderWithProviders`, and the hook's first props. */
export interface RenderHookWithProvidersOptions<Props> extends RenderWithProvidersOptions {
  /** The props the hook gets on its first render; `rerender` passes new ones. */
  initialProps?: Props;
}

/**
 * Renders a hook inside the providers of the app, like `renderWithProviders` renders a component.
 *
 * @example
 * const { result } = renderHookWithProviders(() => useFetchFile(fileId), { env });
 */
export function renderHookWithProviders<Result, Props>(
  hook: (props: Props) => Result,
  { initialProps, ...options }: RenderHookWithProvidersOptions<Props> = {}
): RenderHookResult<Result, Props> {
  return renderHook(hook, { initialProps, wrapper: createProviders(options) });
}
