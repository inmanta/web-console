import { words } from "@inmanta/web-console-core";
import { ImageHelper } from "@inmanta/web-console-core/Common";

/**
 * Returns why an image file can't be used as an environment icon, or null when it can.
 */
export const getImageError = (file: File): string | null => {
  switch (ImageHelper.validateFile(file)) {
    case "TYPE":
      return words("error.image.type")(file.name, file.type);
    case "SIZE":
      return words("error.image.size")(file.name, ImageHelper.formatFileSize(file));
    default:
      return null;
  }
};
