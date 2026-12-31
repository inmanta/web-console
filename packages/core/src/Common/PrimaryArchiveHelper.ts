import { ArchiveHelper, FileManager } from "@inmanta/web-console-core";

/**
 * Saves the support archive as `support-archive.zip`.
 *
 * @param fileManager downloads the file
 */
export function PrimaryArchiveHelper(fileManager: FileManager): ArchiveHelper {
  return {
    triggerDownload: (blob) => fileManager.download(blob, "support-archive.zip"),
  };
}
