import { FileFetcher } from "@inmanta/web-console-core";
import { useGetFile } from "@inmanta/web-console-core/Queries/Slices/Server";

/**
 * The FileFetcher the app provides: it fetches the file from the server.
 */
export const FileFetcherImpl: FileFetcher = {
  useFile: (hash) => useGetFile(hash),
};
