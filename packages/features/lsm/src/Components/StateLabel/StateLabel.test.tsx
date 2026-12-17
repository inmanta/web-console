import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { ServiceModel } from "@inmanta/web-console-core";
import * as Service from "@inmanta/web-console-test-utils/Data/Service";
import * as State from "@inmanta/web-console-test-utils/Data/Service/state";
import { StateLabel } from "./StateLabel";

describe("StateLabel", () => {
  it("renders the matching lifecycle state's web_label, web_icon and web_description (issue #7094)", async () => {
    const service: ServiceModel = {
      ...Service.a,
      lifecycle: {
        ...Service.a.lifecycle,
        states: Service.a.lifecycle.states.map((state) =>
          state.name === State.withAnnotations.name ? State.withAnnotations : state
        ),
      },
    };

    render(<StateLabel service={service} state="creating" />);

    expect(screen.getByText("Creating")).toBeVisible();
    expect(screen.getByTestId("FaCogs")).toBeVisible();

    await userEvent.hover(screen.getByText("Creating"));

    expect(await screen.findByRole("tooltip")).toHaveTextContent(
      "The service is being deployed for the first time."
    );
  });
});
