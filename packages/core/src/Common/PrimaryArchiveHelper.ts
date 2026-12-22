import { ArchiveHelper, FileManager } from "@inmanta/web-console-core";

export class PrimaryArchiveHelper implements ArchiveHelper {
  constructor(private readonly fileManager: FileManager) {}

  triggerDownload(blob: Blob): void {
    this.fileManager.download(blob, "support-archive.zip");
  }
}
