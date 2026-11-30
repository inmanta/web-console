/**
 * Test setup for the resource list of the diff, used by the Compliance Check and Desired State
 * Compare page tests. happy-dom lays nothing out, so the virtualized list would draw no rows.
 */

/**
 * Gives the element the resource list scrolls in a visible height, so the list draws rows. The
 * rows themselves stay 0 px high, so every row of the list is drawn.
 */
export const mockResourceListViewport = (): void => {
  vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(1000);
};
