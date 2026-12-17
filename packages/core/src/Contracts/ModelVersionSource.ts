import type { DesiredStateVersion } from "../Domain/DesiredStateVersion";
import type { UseInfiniteQueryResult, UseQueryResult } from "@tanstack/react-query";

/**
 * The model versions of the environment, for the `ui` model version selects (the dry run dialog
 * and the Desired State Compare page). The shell provides the implementation, which calls the
 * server.
 */
export interface ModelVersionSource {
  /** The model versions of the environment, newest first, page by page. */
  useModelVersions(): UseInfiniteQueryResult<DesiredStateVersion[], Error>;

  /** One model version, or null when there is none. Doesn't fetch until the version is known. */
  useModelVersion(
    modelVersion: number | undefined
  ): UseQueryResult<DesiredStateVersion | null, Error>;
}
