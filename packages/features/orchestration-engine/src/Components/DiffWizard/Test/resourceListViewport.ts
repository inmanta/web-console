/**
 * Gives every element a `clientHeight` of 1000 px, so the virtualized resource list draws rows.
 * TanStack Virtual reads the viewport from `clientHeight`, which happy-dom returns as 0.
 */
export const mockResourceListViewport = (): void => {
  vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(1000);
};
