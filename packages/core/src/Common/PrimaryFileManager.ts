import { saveAs } from "file-saver";
import { FileManager } from "@inmanta/web-console-core";

export function PrimaryFileManager(): FileManager {
  return {
    download(blob, filename) {
      saveAs(blob, filename);
    },
  };
}
