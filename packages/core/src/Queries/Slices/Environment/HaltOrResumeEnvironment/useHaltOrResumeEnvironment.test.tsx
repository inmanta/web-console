import React from "react";
import { fireEvent, screen, waitFor } from "@testing-library/react";
import { HttpResponse, http } from "msw";
import { words } from "@inmanta/web-console-core";
import { renderWithProviders } from "@inmanta/web-console-test-utils/Utils/renderWithProviders";
import { setupTestServer } from "@inmanta/web-console-test-utils/Utils/setupTestServer";
import { HaltOrResume } from "./types";
import { useHaltOrResumeEnvironment } from "./useHaltOrResumeEnvironment";

const setup = (action: HaltOrResume) => {
  const Component: React.FC = () => {
    const triggerHaltOrResume = useHaltOrResumeEnvironment();

    return <button onClick={() => triggerHaltOrResume(action)}>Open</button>;
  };

  renderWithProviders(<Component />);
};

describe("useHaltOrResumeEnvironment", () => {
  const requestedActions: string[] = [];
  const server = setupTestServer(
    http.post("/api/v2/actions/environment/:action", ({ params }) => {
      requestedActions.push(String(params.action));

      return new HttpResponse(null, { status: 200 });
    })
  );

  beforeAll(() => {
    server.listen();
  });

  afterEach(() => {
    requestedActions.length = 0;
  });

  afterAll(() => {
    server.close();
  });

  it("asks to confirm halting and halts the environment on Yes", async () => {
    setup("halt");

    fireEvent.click(screen.getByRole("button", { name: "Open" }));

    expect(await screen.findByText(words("environment.halt.details"))).toBeVisible();

    fireEvent.click(screen.getByRole("button", { name: words("yes") }));

    await waitFor(() => expect(requestedActions).toEqual(["halt"]));
  });

  it("closes without resuming the environment on No", async () => {
    setup("resume");

    fireEvent.click(screen.getByRole("button", { name: "Open" }));

    expect(await screen.findByText(words("environment.resume.details"))).toBeVisible();

    fireEvent.click(screen.getByRole("button", { name: words("no") }));

    await waitFor(() =>
      expect(screen.queryByText(words("environment.resume.details"))).not.toBeInTheDocument()
    );
    expect(requestedActions).toEqual([]);
  });
});
