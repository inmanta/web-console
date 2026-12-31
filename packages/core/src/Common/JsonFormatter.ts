import { Formatter } from "@inmanta/web-console-core";

/**
 * Formats a value as JSON with two-space indentation.
 */
export function JsonFormatter(): Formatter<unknown> {
  return {
    format: (source) => JSON.stringify(source, null, 2),
  };
}
