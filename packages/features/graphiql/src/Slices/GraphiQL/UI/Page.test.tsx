import React from "react";
import { screen } from "@testing-library/react";
import { HttpResponse, http } from "msw";
import { words } from "@inmanta/web-console-core";
import { graphiqlFeature } from "@inmanta/web-console-feature-graphiql";
import { renderWithProviders } from "@inmanta/web-console-test-utils/Utils/renderWithProviders";
import { setupTestServer } from "@inmanta/web-console-test-utils/Utils/setupTestServer";
import { Page } from "./Page";

// Stub out the heavy GraphiQL editor — we only test the page shell here.
vi.mock("graphiql", () => ({
  HISTORY_PLUGIN: { title: "History" },
  GraphiQL: ({ plugins }: { plugins: { title: string }[] }) => (
    <div data-testid="graphiql-editor" data-plugins={plugins.map(({ title }) => title).join(",")} />
  ),
}));

function setup(search = "") {
  renderWithProviders(<Page />, {
    initialEntries: [`/graphiql${search}`],
    features: [graphiqlFeature],
  });
}

describe("GraphiQL Page", () => {
  const server = setupTestServer(
    http.get("/api/v2/graphql/schema", () => HttpResponse.json({ data: {} }, { status: 200 }))
  );

  beforeAll(() => server.listen());
  beforeEach(() => server.resetHandlers());
  afterAll(() => server.close());

  test("renders the page heading", async () => {
    setup();

    expect(
      await screen.findByRole("heading", { name: words("graphiql.title") })
    ).toBeInTheDocument();
  });

  test("renders the GraphiQL editor", async () => {
    setup();

    expect(await screen.findByTestId("graphiql-editor")).toBeInTheDocument();
  });

  test("GIVEN the page THEN the editor only has the history plugin, not the query builder or collections", async () => {
    setup();

    expect(await screen.findByTestId("graphiql-editor")).toHaveAttribute("data-plugins", "History");
  });

  test("renders correctly with an env query param", async () => {
    setup("?env=test-env-id");

    expect(
      await screen.findByRole("heading", { name: words("graphiql.title") })
    ).toBeInTheDocument();
    expect(await screen.findByTestId("graphiql-editor")).toBeInTheDocument();
  });

  test("still renders the editor when the schema fetch fails", async () => {
    server.use(
      http.get("/api/v2/graphql/schema", () =>
        HttpResponse.json({ message: "internal error" }, { status: 500 })
      )
    );

    setup();

    expect(
      await screen.findByRole("heading", { name: words("graphiql.title") })
    ).toBeInTheDocument();
    expect(await screen.findByTestId("graphiql-editor")).toBeInTheDocument();
  });
});
