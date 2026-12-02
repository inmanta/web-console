import { ModelVersionSource } from "@inmanta/web-console-core";
import {
  useGetDesiredStateVersion,
  useGetDesiredStateVersions,
} from "@inmanta/web-console-core/Queries/Slices/DesiredState";

/**
 * The ModelVersionSource the app provides: it loads the model versions from the server.
 * It isn't exported from the Dependency index: it imports queries, which import DependencyContext.
 */
export const ModelVersionSourceImpl: ModelVersionSource = {
  useModelVersions: () => useGetDesiredStateVersions(),
  useModelVersion: (modelVersion) => useGetDesiredStateVersion(modelVersion),
};
