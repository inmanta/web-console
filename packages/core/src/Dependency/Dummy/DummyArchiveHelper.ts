import { ArchiveHelper } from "@inmanta/web-console-core";

/**
 * The archive helper of the default dependency context: throws until the app provides its own.
 */
export function DummyArchiveHelper(): ArchiveHelper {
  return {
    triggerDownload() {
      throw new Error("Method not implemented.");
    },
  };
}
