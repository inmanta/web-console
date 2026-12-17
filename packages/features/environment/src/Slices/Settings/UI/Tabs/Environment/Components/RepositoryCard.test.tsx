import { act } from "react";
import { screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { configureAxe } from "jest-axe";
import { http, HttpResponse } from "msw";
import { FlatEnvironment, words } from "@inmanta/web-console-core";
import { EnvironmentDetails } from "@inmanta/web-console-test-utils";
import { renderWithProviders } from "@inmanta/web-console-test-utils/Utils/renderWithProviders";
import { setupTestServer } from "@inmanta/web-console-test-utils/Utils/setupTestServer";
import { formatRepositoryUrlWithMaskedCredentials } from "../helpers";
import { RepositoryCard } from "./RepositoryCard";

const axe = configureAxe({
  rules: {
    // disable landmark rules when testing isolated components.
    region: { enabled: false },
  },
});

const environment: FlatEnvironment = {
  ...EnvironmentDetails.env,
  repo_url: "git@code.inmanta.com:inmanta-infra/project.git",
  repo_branch: "main",
};

const getCard = () =>
  screen.getByRole("region", { name: words("settings.environment.repository.title") });

const getUrlInput = () =>
  screen.getByRole("textbox", { name: `${words("settings.environment.repository.url")}-input` });

const getBranchInput = () =>
  screen.getByRole("textbox", {
    name: `${words("settings.environment.repository.branch")}-input`,
  });

describe("RepositoryCard", () => {
  const server = setupTestServer();

  beforeAll(() => server.listen());
  afterEach(() => server.resetHandlers());
  afterAll(() => server.close());

  test("shows the URL, branch, host and path of the repository", async () => {
    renderWithProviders(<RepositoryCard environment={environment} />);

    const card = getCard();

    expect(within(card).getByText(environment.repo_url)).toBeVisible();
    expect(within(card).getByText(environment.repo_branch)).toBeVisible();
    expect(
      within(card).getByText(
        words("settings.environment.repository.locationValue")(
          "code.inmanta.com",
          "inmanta-infra/project"
        )
      )
    ).toBeVisible();

    await act(async () => {
      const results = await axe(document.body);

      expect(results).toHaveNoViolations();
    });
  });

  test("shows the URL with its credentials masked, and edits the full URL", async () => {
    const repositoryUrl = "https://deploy:secret@github.com/inmanta/project.git";

    renderWithProviders(
      <RepositoryCard environment={{ ...environment, repo_url: repositoryUrl }} />
    );

    // formatRepositoryUrlWithMaskedCredentials has its own tests on fixed values.
    expect(
      within(getCard()).getByText(formatRepositoryUrlWithMaskedCredentials(repositoryUrl))
    ).toBeVisible();
    expect(within(getCard()).queryByText(repositoryUrl)).not.toBeInTheDocument();

    await userEvent.click(
      screen.getByRole("button", { name: words("settings.environment.repository.edit") })
    );

    expect(getUrlInput()).toHaveValue(repositoryUrl);
  });

  test("shows Not set for an environment without repository", () => {
    renderWithProviders(
      <RepositoryCard environment={{ ...environment, repo_url: "", repo_branch: "" }} />
    );

    expect(within(getCard()).getAllByText(words("settings.notSet"))).toHaveLength(2);
    expect(
      within(getCard()).queryByText(words("settings.environment.repository.location"))
    ).not.toBeInTheDocument();
  });

  test("saves the URL and branch together", async () => {
    const requestBodies: unknown[] = [];

    server.use(
      http.post(`/api/v2/environment/${environment.id}`, async ({ request }) => {
        requestBodies.push(await request.json());

        return HttpResponse.json();
      })
    );
    renderWithProviders(<RepositoryCard environment={environment} />);

    await userEvent.click(
      screen.getByRole("button", { name: words("settings.environment.repository.edit") })
    );

    expect(screen.getByText(words("settings.environment.repository.nextCompile"))).toBeVisible();

    await userEvent.clear(getUrlInput());
    await userEvent.type(getUrlInput(), "https://github.com/inmanta/quickstart.git");
    await userEvent.clear(getBranchInput());
    await userEvent.type(getBranchInput(), "develop");

    await act(async () => {
      const results = await axe(document.body);

      expect(results).toHaveNoViolations();
    });

    await userEvent.click(screen.getByRole("button", { name: words("save") }));

    expect(await screen.findByText(words("settings.update"))).toBeVisible();
    expect(requestBodies).toEqual([
      {
        name: environment.name,
        repository: "https://github.com/inmanta/quickstart.git",
        branch: "develop",
      },
    ]);
    expect(
      screen.queryByRole("textbox", {
        name: `${words("settings.environment.repository.url")}-input`,
      })
    ).toBeNull();
  });

  test("goes back to the repository without a request when the edit is canceled", async () => {
    let requestCount = 0;

    server.use(
      http.post(`/api/v2/environment/${environment.id}`, () => {
        requestCount++;

        return HttpResponse.json();
      })
    );
    renderWithProviders(<RepositoryCard environment={environment} />);

    await userEvent.click(
      screen.getByRole("button", { name: words("settings.environment.repository.edit") })
    );
    await userEvent.type(getBranchInput(), "-changed");
    await userEvent.click(screen.getByRole("button", { name: words("cancel") }));

    expect(within(getCard()).getByText(environment.repo_branch)).toBeVisible();
    expect(requestCount).toBe(0);
  });
});
