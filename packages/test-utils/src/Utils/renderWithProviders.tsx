import React from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { render, RenderResult } from "@testing-library/react";
import {
  MockedDependencyProvider,
  MockedDependencyProviderProps,
} from "@inmanta/web-console-test-utils/Inject";
import { TestMemoryRouter } from "./TestMemoryRouter";
import { testClient } from "./react-query-setup";

export interface RenderWithProvidersOptions extends MockedDependencyProviderProps {
  /**
   * The history of the router; the last entry is the current url. Defaults to `/?env=aaa`.
   */
  initialEntries?: string[];
}

/**
 * Renders a component inside the providers of the app: the shared `testClient`, a
 * `TestMemoryRouter` and the `MockedDependencyProvider`. The providers are the render's wrapper,
 * so `rerender` keeps them.
 *
 * @example
 * renderWithProviders(<Page />, { features: [lsmFeature], initialEntries: ["/?env=aaa&state=up"] });
 *
 * @param ui - the component to render
 * @param options - the url to start at, and the dependencies to provide (`MockedDependencyProvider`'s props)
 * @returns the result of `render`
 */
export function renderWithProviders(
  ui: React.ReactNode,
  { initialEntries, ...dependencies }: RenderWithProvidersOptions = {}
): RenderResult {
  const Providers: React.FC<React.PropsWithChildren> = ({ children }) => (
    <QueryClientProvider client={testClient}>
      <TestMemoryRouter initialEntries={initialEntries}>
        <MockedDependencyProvider {...dependencies}>{children}</MockedDependencyProvider>
      </TestMemoryRouter>
    </QueryClientProvider>
  );

  return render(ui, { wrapper: Providers });
}
