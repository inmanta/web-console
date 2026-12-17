import { describeAppComposition } from "@inmanta/web-console-test-utils/Utils/describeAppComposition";
import { app } from "./app";

describeAppComposition(app);

test("GIVEN the features of the app THEN it ships the OSS features only", () => {
  expect(app.features.map(({ id }) => id)).toEqual([
    "shell",
    "environment",
    "graphiql",
    "user-management",
    "resource-manager",
    "orchestration-engine",
  ]);
});
