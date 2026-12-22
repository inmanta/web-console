import { FileManager } from "@inmanta/web-console-core";

export function MockFileManager(): FileManager {
  return {
    download() {
      return undefined;
    },
  };
}
