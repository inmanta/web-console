import { waitFor } from "@testing-library/react";
import { buildSchema, introspectionFromSchema } from "graphql";
import { HttpResponse, http } from "msw";
import { renderHookWithProviders } from "@inmanta/web-console-test-utils/Utils/renderWithProviders";
import { setupTestServer } from "@inmanta/web-console-test-utils/Utils/setupTestServer";
import { useGetGraphQLSchema } from "./useGetGraphQLSchema";

describe("useGetGraphQLSchema", () => {
  const server = setupTestServer();

  beforeAll(() => server.listen());
  afterEach(() => server.resetHandlers());
  afterAll(() => server.close());

  test("GIVEN an introspection result THEN it resolves to the schema built from it", async () => {
    const introspection = introspectionFromSchema(buildSchema("type Query { name: String }"));

    server.use(
      http.get("/api/v2/graphql/schema", () => HttpResponse.json({ data: introspection }))
    );

    const { result } = renderHookWithProviders(() => useGetGraphQLSchema());

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data?.getQueryType()?.getFields()).toHaveProperty("name");
  });

  test("GIVEN a rerender and a refetch with the same response THEN the schema stays the same object", async () => {
    const introspection = introspectionFromSchema(buildSchema("type Query { name: String }"));

    server.use(
      http.get("/api/v2/graphql/schema", () => HttpResponse.json({ data: introspection }))
    );

    const { result, rerender } = renderHookWithProviders(() => useGetGraphQLSchema());

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    const schema = result.current.data;
    const { dataUpdatedAt } = result.current;

    rerender();
    expect(result.current.data).toBe(schema);

    await result.current.refetch();
    await waitFor(() => expect(result.current.dataUpdatedAt).toBeGreaterThan(dataUpdatedAt));

    expect(result.current.data).toBe(schema);
  });

  test("GIVEN a body that is no introspection result THEN the query fails", async () => {
    server.use(http.get("/api/v2/graphql/schema", () => HttpResponse.json({ data: {} })));

    const { result } = renderHookWithProviders(() => useGetGraphQLSchema());

    await waitFor(() => expect(result.current.isError).toBe(true));

    expect(result.current.error?.message).toMatch(/introspection result/);
  });
});
