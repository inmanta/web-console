import { act } from "react";
import { screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { configureAxe } from "jest-axe";
import { http, HttpResponse } from "msw";
import inmantaLogo from "@images/inmanta-wings.svg";
import { FlatEnvironment, words } from "@inmanta/web-console-core";
import { EnvironmentDetails, Project } from "@inmanta/web-console-test-utils";
import { renderWithProviders } from "@inmanta/web-console-test-utils/Utils/renderWithProviders";
import { setupTestServer } from "@inmanta/web-console-test-utils/Utils/setupTestServer";
import { OverviewCard } from "./OverviewCard";

const axe = configureAxe({
  rules: {
    // disable landmark rules when testing isolated components.
    region: { enabled: false },
  },
});

const environment: FlatEnvironment = {
  ...EnvironmentDetails.env,
  description: "The environment of the tests",
  project_id: Project.a.id,
  projectName: Project.a.name,
};

const setup = (isProtected: boolean = false) =>
  renderWithProviders(<OverviewCard environment={environment} projects={Project.list} />, {
    env: {
      ...environment,
      settings: { ...environment.settings, protected_environment: isProtected },
    },
  });

const getCard = () => screen.getByRole("region", { name: environment.name });

describe("OverviewCard", () => {
  const server = setupTestServer();

  beforeAll(() => server.listen());
  afterEach(() => server.resetHandlers());
  afterAll(() => server.close());

  test("shows the Inmanta logo, project, name and description of an environment without icon", async () => {
    setup();

    const card = getCard();

    expect(within(card).getByRole("img", { name: "Environment icon" })).toHaveAttribute(
      "src",
      inmantaLogo
    );
    expect(
      within(card).getByText(words("settings.environment.overview.inProject")(Project.a.name))
    ).toBeVisible();
    expect(within(card).getByRole("heading", { level: 2, name: environment.name })).toBeVisible();
    expect(within(card).getByText(environment.description ?? "")).toBeVisible();
    expect(
      within(card).queryByText(words("settings.environment.overview.noDescription"))
    ).not.toBeInTheDocument();
    expect(
      within(card).queryByText(words("settings.environment.overview.protected"))
    ).not.toBeInTheDocument();

    await act(async () => {
      const results = await axe(document.body);

      expect(results).toHaveNoViolations();
    });
  });

  test("shows No description for an environment without description", () => {
    renderWithProviders(
      <OverviewCard environment={{ ...environment, description: "" }} projects={Project.list} />
    );

    expect(
      within(getCard()).getByText(words("settings.environment.overview.noDescription"))
    ).toBeVisible();
  });

  test("shows the Protected label for a protected environment", () => {
    setup(true);

    expect(
      within(getCard()).getByText(words("settings.environment.overview.protected"))
    ).toBeVisible();
  });

  test("saves the name, description, icon and project together", async () => {
    const requestBodies: unknown[] = [];

    server.use(
      http.post(`/api/v2/environment/${environment.id}`, async ({ request }) => {
        requestBodies.push(await request.json());

        return HttpResponse.json();
      })
    );
    setup();

    await userEvent.click(
      screen.getByRole("button", { name: words("settings.environment.overview.edit") })
    );

    const nameInput = screen.getByRole("textbox", { name: `${words("name")}-input` });

    await userEvent.clear(nameInput);
    await userEvent.type(nameInput, "renamed");

    await act(async () => {
      const results = await axe(document.body);

      expect(results).toHaveNoViolations();
    });

    await userEvent.click(screen.getByRole("button", { name: words("save") }));

    expect(await screen.findByText(words("settings.update"))).toBeVisible();
    expect(requestBodies).toEqual([
      {
        name: "renamed",
        description: environment.description,
        icon: "",
        project_id: environment.project_id,
      },
    ]);
    expect(screen.queryByRole("textbox", { name: `${words("name")}-input` })).toBeNull();
  });

  test("saves the id of another selected project", async () => {
    const requestBodies: unknown[] = [];

    server.use(
      http.post(`/api/v2/environment/${environment.id}`, async ({ request }) => {
        requestBodies.push(await request.json());

        return HttpResponse.json();
      })
    );
    setup();

    await userEvent.click(
      screen.getByRole("button", { name: words("settings.environment.overview.edit") })
    );

    const projectInput = screen.getByRole("combobox", {
      name: `${words("settings.environment.overview.project")}-select-toggleFilterInput`,
    });

    await userEvent.clear(projectInput);
    await userEvent.type(projectInput, Project.b.name);
    await userEvent.click(await screen.findByRole("option", { name: Project.b.name }));
    await userEvent.click(screen.getByRole("button", { name: words("save") }));

    expect(await screen.findByText(words("settings.update"))).toBeVisible();
    expect(requestBodies).toEqual([expect.objectContaining({ project_id: Project.b.id })]);
  });

  test("disables Save and shows an error when the name is empty", async () => {
    setup();

    await userEvent.click(
      screen.getByRole("button", { name: words("settings.environment.overview.edit") })
    );
    await userEvent.clear(screen.getByRole("textbox", { name: `${words("name")}-input` }));

    expect(screen.getByText(words("settings.environment.overview.nameRequired"))).toBeVisible();
    expect(screen.getByRole("button", { name: words("save") })).toBeDisabled();
  });

  test("disables Save and shows an error when the project is cleared", async () => {
    setup();

    await userEvent.click(
      screen.getByRole("button", { name: words("settings.environment.overview.edit") })
    );
    await userEvent.click(screen.getByRole("button", { name: "Clear input value" }));

    expect(
      await screen.findByText(words("settings.environment.overview.projectRequired"))
    ).toBeVisible();
    expect(screen.getByRole("button", { name: words("save") })).toBeDisabled();
  });

  test("goes back to the environment without a request when the edit is canceled", async () => {
    let requestCount = 0;

    server.use(
      http.post(`/api/v2/environment/${environment.id}`, () => {
        requestCount++;

        return HttpResponse.json();
      })
    );
    setup();

    await userEvent.click(
      screen.getByRole("button", { name: words("settings.environment.overview.edit") })
    );
    await userEvent.type(
      screen.getByRole("textbox", { name: `${words("name")}-input` }),
      "-changed"
    );
    await userEvent.click(screen.getByRole("button", { name: words("cancel") }));

    expect(
      within(getCard()).getByRole("heading", { level: 2, name: environment.name })
    ).toBeVisible();
    expect(requestCount).toBe(0);
  });

  test("keeps the form open and shows the error when saving fails", async () => {
    server.use(
      http.post(`/api/v2/environment/${environment.id}`, () =>
        HttpResponse.json({ message: "Invalid environment name" }, { status: 400 })
      )
    );
    setup();

    await userEvent.click(
      screen.getByRole("button", { name: words("settings.environment.overview.edit") })
    );
    await userEvent.click(screen.getByRole("button", { name: words("save") }));

    expect(await screen.findByText("Invalid environment name")).toBeVisible();
    expect(screen.getByRole("textbox", { name: `${words("name")}-input` })).toBeVisible();
  });
});
