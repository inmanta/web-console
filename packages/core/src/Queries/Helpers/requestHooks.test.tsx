import { HttpResponse, http } from "msw";
import { words } from "@inmanta/web-console-core";
import { renderHookWithProviders } from "@inmanta/web-console-test-utils/Utils/renderWithProviders";
import { setupTestServer } from "@inmanta/web-console-test-utils/Utils/setupTestServer";
import { useGet, usePost } from "./requestHooks";

const environmentId = "c85c0a64-ed45-4cba-bdc5-703f65a225f7";
const projectsPath = "/api/v2/project";

describe("requestHooks", () => {
  const server = setupTestServer();

  beforeAll(() => server.listen());
  afterEach(() => server.resetHandlers());
  afterAll(() => server.close());

  it("GIVEN a GET request with an empty body THEN it rejects with an empty response error", async () => {
    server.use(http.get(projectsPath, () => new HttpResponse(null, { status: 200 })));
    const get = renderHookWithProviders(() => useGet(environmentId)).result.current;

    await expect(get(projectsPath)).rejects.toMatchObject({
      message: words("error.response.empty"),
      status: 200,
    });
  });

  it("GIVEN a POST request that expects a response body and gets an empty one THEN it rejects with an empty response error", async () => {
    server.use(http.post(projectsPath, () => new HttpResponse(null, { status: 201 })));
    const post = renderHookWithProviders(() => usePost(environmentId, { expectResponseBody: true }))
      .result.current;

    await expect(post(projectsPath, {})).rejects.toMatchObject({
      message: words("error.response.empty"),
      status: 201,
    });
  });

  it("GIVEN a POST request that doesn't require a response body and gets an empty one THEN it resolves to undefined", async () => {
    server.use(http.post(projectsPath, () => new HttpResponse(null, { status: 200 })));
    const post = renderHookWithProviders(() => usePost(environmentId)).result.current;

    await expect(post(projectsPath, {})).resolves.toBeUndefined();
  });
});
