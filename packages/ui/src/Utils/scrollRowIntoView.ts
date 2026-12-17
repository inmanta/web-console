export function scrollRowIntoView(
  rowRef: React.RefObject<HTMLSpanElement | null>,
  options: ScrollIntoViewOptions = { block: "center" }
): void {
  if (rowRef && rowRef.current) {
    scrollElementIntoView(rowRef.current, options);
  }
}

function scrollElementIntoView(
  element: HTMLSpanElement | null,
  options: ScrollIntoViewOptions = { block: "center" }
): void {
  // Scrolls after the pending render.
  setTimeout(() => {
    if (element !== null) {
      element.scrollIntoView(options);
    }
  }, 0);
}
