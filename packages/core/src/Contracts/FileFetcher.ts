import type { UseMutationResult } from "@tanstack/react-query";

/**
 * Fetches the content of a file the orchestrator stores, for the `ui` components that show one
 * (AttributeList's FileBlock). The shell provides the implementation, which calls the server.
 */
export interface FileFetcher {
  /**
   * A mutation that fetches the file with this hash when it runs, and resolves to its content.
   */
  useFile(hash: string): UseMutationResult<string, Error, void>;
}
