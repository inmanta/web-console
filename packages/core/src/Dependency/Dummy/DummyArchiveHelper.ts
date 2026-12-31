import { ArchiveHelper } from "@inmanta/web-console-core";

/**
 * The placeholder archive helper of the default dependency context and of `DependencyProvider` when
 * the app passes none. `triggerDownload` always throws.
 */
export function DummyArchiveHelper(): ArchiveHelper {
  return {
    triggerDownload() {
      throw new Error("Method not implemented.");
    },
  };
}
