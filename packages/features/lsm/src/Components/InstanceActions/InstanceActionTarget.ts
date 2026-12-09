import { ParsedNumber } from "@inmanta/web-console-core";

/**
 * The instance an instance action acts on.
 */
export interface InstanceActionTarget {
  /** The id of the instance. */
  instanceId: string;

  /** The name of the service. */
  serviceName: string;

  /** The current version of the instance. */
  instanceVersion: ParsedNumber;
}
