import { waitFor } from "@testing-library/react";
import { HttpResponse, http } from "msw";
import { response } from "@inmanta/web-console-test-utils/Data/resource";
import { renderHookWithProviders } from "@inmanta/web-console-test-utils/Utils/renderWithProviders";
import { setupTestServer } from "@inmanta/web-console-test-utils/Utils/setupTestServer";
import { useGetInstanceResources } from "./useGetInstanceResources";

const [first, second] = response.data.resources.edges;

describe("useGetInstanceResources", () => {
  const server = setupTestServer();

  beforeAll(() => server.listen());
  afterEach(() => server.resetHandlers());
  afterAll(() => server.close());

  test("GIVEN the resources span several pages THEN returns all of them, filtered on the instance version", async () => {
    const requests: { filter: unknown; after?: string }[] = [];

    server.use(
      http.post("/api/v2/graphql", async ({ request }) => {
        const { variables } = (await request.json()) as { variables: (typeof requests)[number] };

        requests.push(variables);
        const isFirstPage = variables.after === undefined;

        return HttpResponse.json({
          data: {
            data: {
              resources: {
                pageInfo: { hasNextPage: isFirstPage, endCursor: isFirstPage ? "cursor-1" : null },
                edges: [isFirstPage ? first : second],
              },
            },
            errors: null,
            extensions: {},
          },
        });
      })
    );

    const { result } = renderHookWithProviders(() =>
      useGetInstanceResources("instance-1", 3).useContinuous()
    );

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data?.map((resource) => resource.resourceId)).toEqual([
      first.node.resourceId,
      second.node.resourceId,
    ]);
    expect(requests[0].filter).toMatchObject({
      serviceInstance: ["instance-1"],
      instanceVersion: 3,
    });
    expect(requests[1].after).toBe("cursor-1");
  });
});
