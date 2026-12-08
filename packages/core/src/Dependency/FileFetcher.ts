import { FileFetcher } from "@inmanta/web-console-core";
import { useFetchFile } from "@inmanta/web-console-core/Queries/Slices/Server";

/**
 * The FileFetcher the app provides: it fetches the file from the server.
 * It isn't exported from the Dependency index: it imports queries, which import DependencyContext.
 */
export const FileFetcherImpl: FileFetcher = {
  useFile: (hash) => useFetchFile(hash),
};
