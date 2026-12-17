import { waitFor } from "@testing-library/react";
import { HttpResponse, http } from "msw";
import { renderHookWithProviders } from "@inmanta/web-console-test-utils/Utils/renderWithProviders";
import { setupTestServer } from "@inmanta/web-console-test-utils/Utils/setupTestServer";
import { useGetInstanceResources } from "./useGetInstanceResources";

const node = (resourceId: string) => ({
  resourceId,
  resourceType: "std::File",
  agent: "agent1",
  resourceIdValue: resourceId,
  requiresLength: 0,
  state: {
    isDeploying: false,
    lastHandlerRun: "SUCCESSFUL",
    compliance: "COMPLIANT",
    blocked: "NOT_BLOCKED",
    lastHandlerRunAt: null,
    isOrphan: false,
  },
});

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
                edges: [
                  {
                    node: node(
                      isFirstPage ? "std::File[agent1,path=/a]" : "std::File[agent1,path=/b]"
                    ),
                  },
                ],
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
      "std::File[agent1,path=/a]",
      "std::File[agent1,path=/b]",
    ]);
    expect(requests[0].filter).toMatchObject({
      serviceInstance: ["instance-1"],
      instanceVersion: 3,
    });
    expect(requests[1].after).toBe("cursor-1");
  });
});
