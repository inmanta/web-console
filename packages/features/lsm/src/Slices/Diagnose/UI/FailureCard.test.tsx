import { screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { getFeatureRoutes, words } from "@inmanta/web-console-core";
import { lsmFeature } from "@inmanta/web-console-feature-lsm";
import { stubRoute } from "@inmanta/web-console-test-utils/Inject/stubRoute";
import { renderWithProviders } from "@inmanta/web-console-test-utils/Utils/renderWithProviders";
import { FailureCard } from "./FailureCard";

const resourceId = "unittest::Resource[internal,name=abc],v=2";

describe("FailureCard", () => {
  test("GIVEN the linked pages THEN the menu items link to the resource and the model version", async () => {
    renderWithProviders(
      <FailureCard
        resourceId={resourceId}
        failure={{
          instance_version: 3,
          model_version: 2,
          resource_id: resourceId,
          time: new Date("2021-05-03T13:10:05.978048"),
          message: "deploy failed",
        }}
      />,
      {
        features: [lsmFeature],
        routes: [
          ...getFeatureRoutes([lsmFeature]),
          stubRoute("ResourceDetails"),
          stubRoute("DesiredStateDetails"),
        ],
      }
    );

    await userEvent.click(screen.getByRole("button", { name: "actions-dropdown" }));

    const resourceDetails = screen.getByRole("menuitem", {
      name: words("diagnose.links.resourceDetails"),
    });
    const modelVersion = screen.getByRole("menuitem", {
      name: words("diagnose.links.modelVersionDetails"),
    });

    expect(resourceDetails).toHaveAttribute(
      "href",
      "/resources/unittest::Resource%5Binternal,name=abc%5D?env=aaa"
    );
    expect(modelVersion).toHaveAttribute("href", "/desiredstate/2?env=aaa");

    await userEvent.keyboard("{ArrowDown}");

    expect(resourceDetails).toHaveFocus();

    await userEvent.keyboard("{ArrowDown}");

    expect(modelVersion).toHaveFocus();
  });
});
