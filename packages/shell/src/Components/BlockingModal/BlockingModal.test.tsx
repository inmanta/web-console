import { act } from "react";
import { screen, waitFor } from "@testing-library/react";
import { configureAxe } from "jest-axe";
import { words } from "@inmanta/web-console-core";
import { renderWithProviders } from "@inmanta/web-console-test-utils/Utils/renderWithProviders";
import { BlockingModal } from "./BlockingModal";

const axe = configureAxe({
  rules: {
    region: { enabled: false },
    "aria-dialog-name": { enabled: false },
  },
});

test("Given BlockingModal WHEN firing corresponding events THEN Modal will appear and disappear", async () => {
  renderWithProviders(<BlockingModal />);

  expect(screen.queryByTestId("blocking-modal-message")).not.toBeInTheDocument();

  act(() => {
    document.dispatchEvent(new CustomEvent("halt-event"));
  });
  expect(screen.getByTestId("blocking-modal-message")).toHaveTextContent(
    words("environment.halt.process")
  );

  await act(async () => {
    const results = await axe(document.body);
    expect(results).toHaveNoViolations();
  });

  act(() => {
    document.dispatchEvent(new CustomEvent("close-blocking-modal"));
  });
  await waitFor(() =>
    expect(screen.queryByTestId("blocking-modal-message")).not.toBeInTheDocument()
  );

  act(() => {
    document.dispatchEvent(new CustomEvent("resume-event"));
  });
  expect(screen.getByTestId("blocking-modal-message")).toHaveTextContent(
    words("environment.resume.process")
  );

  act(() => {
    document.dispatchEvent(new CustomEvent("close-blocking-modal"));
  });
  await waitFor(() =>
    expect(screen.queryByTestId("blocking-modal-message")).not.toBeInTheDocument()
  );
});
