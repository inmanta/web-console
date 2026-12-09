import { ParsedNumber } from "@inmanta/web-console-core";

/**
 * The instance an instance action acts on.
 */
export interface InstanceActionTarget {
  /** The id of the instance. */
  instanceId: string;

  /** The name of the service entity of the instance. */
  serviceName: string;

  /** The current version of the instance. */
  version: ParsedNumber;
}
