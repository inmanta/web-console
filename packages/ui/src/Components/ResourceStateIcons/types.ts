import type { Resource } from "@inmanta/web-console-core";

/** The compound states of a resource, in the order they are shown. */
export const COMPOUND_STATE_KEYS: (keyof Resource.CompoundStateSummary)[] = [
  "blocked",
  "compliance",
  "lastHandlerRun",
];
