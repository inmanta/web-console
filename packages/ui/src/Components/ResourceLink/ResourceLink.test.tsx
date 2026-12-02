import { render, screen } from "@testing-library/react";
import { words } from "@inmanta/web-console-core";
import { MockedDependencyProvider } from "@inmanta/web-console-test-utils";
import { stubRoute } from "@inmanta/web-console-test-utils/Inject/stubRoute";
import { TestMemoryRouter } from "@inmanta/web-console-test-utils/Utils/TestMemoryRouter";
import { ResourceLink } from "./ResourceLink";

const resourceId = "std::File[agent,path=/tmp/a]";

describe("ResourceLink", () => {
  test("GIVEN the resource details route is registered THEN renders a link to it", () => {
    render(
      <TestMemoryRouter>
        <MockedDependencyProvider routes={[stubRoute("ResourceDetails")]}>
          <ResourceLink resourceId={resourceId} isInline />
        </MockedDependencyProvider>
      </TestMemoryRouter>
    );

    expect(screen.getByRole("link", { name: resourceId }).getAttribute("href")).toMatch(
      /^\/resources\/std/
    );
  });

  test("GIVEN opensInNewTab THEN the link opens the details page in a new browser tab and says so", () => {
    render(
      <TestMemoryRouter>
        <MockedDependencyProvider routes={[stubRoute("ResourceDetails")]}>
          <ResourceLink resourceId={resourceId} isInline opensInNewTab />
        </MockedDependencyProvider>
      </TestMemoryRouter>
    );

    const link = screen.getByRole("link", {
      name: `${resourceId} ${words("link.opensInNewTab")}`,
    });

    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
  });

  test("GIVEN the resource details route is not registered THEN renders the id as plain text", () => {
    render(
      <TestMemoryRouter>
        <MockedDependencyProvider>
          <ResourceLink resourceId={resourceId} isInline />
        </MockedDependencyProvider>
      </TestMemoryRouter>
    );

    expect(screen.getByText(resourceId)).toBeVisible();
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });
});
