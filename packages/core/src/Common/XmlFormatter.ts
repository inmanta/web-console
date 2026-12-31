import formatXml from "xml-formatter";
import { Formatter } from "@inmanta/web-console-core";

/**
 * Formats XML with two-space indentation. Returns the source as it is when it isn't valid XML.
 */
export function XmlFormatter(): Formatter {
  return {
    format(source) {
      try {
        return formatXml(source, {
          collapseContent: true,
          lineSeparator: "\n",
          indentation: "  ",
        });
      } catch {
        return source;
      }
    },
  };
}
