import React from "react";
import { useLocation } from "react-router";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { resourceDetailsWithReferences } from "@inmanta/web-console-feature-resource-manager/Slices/ResourceDetails/Test/resourceDetails";
import { environmentReferences } from "@inmanta/web-console-test-utils/Data/references";
import { renderWithProviders } from "@inmanta/web-console-test-utils/Utils/renderWithProviders";
import { AttributesTab } from "./AttributesTab";

// Prints the current URL so a test can read the expansion state back out of it.
const LocationDisplay: React.FC = () => {
  const location = useLocation();

  return <div data-testid="location">{`${location.pathname}${location.search}`}</div>;
};

const renderTab = (details: typeof resourceDetailsWithReferences, url = "/") =>
  renderWithProviders(
    <>
      <AttributesTab details={details} />
      <LocationDisplay />
    </>,
    { initialEntries: [url] }
  );

test("a nested reference's expansion is kept in the URL and survives a remount", async () => {
  const { unmount } = renderTab(resourceDetailsWithReferences);
  const nodeId = environmentReferences[0].id;

  expect(screen.queryByText(nodeId)).not.toBeInTheDocument();

  await userEvent.click(
    screen.getByRole("button", { name: /std::Environment\(name=CLOUDSMITH_API_KEY\)/ })
  );

  expect(screen.getByText(nodeId)).toBeVisible();

  const url = screen.getByTestId("location").textContent ?? "";

  unmount();
  renderTab(resourceDetailsWithReferences, url);

  expect(screen.getByText(nodeId)).toBeVisible();
});
