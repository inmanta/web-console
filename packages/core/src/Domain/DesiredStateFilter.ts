import * as DateRange from "./DateRange";
import { DesiredStateVersionStatus } from "./DesiredStateVersion";
import * as IntRange from "./IntRange";

/**
 * The filter of the desired state versions list.
 */
export interface Filter {
  version?: IntRange.IntRange[];
  date?: DateRange.DateRange[];
  status?: DesiredStateVersionStatus[];
}

/**
 * The filter as the page keeps it in the url.
 */
export interface FilterWithDefaultHandling extends Filter {
  /** Turns off the default status filter. */
  disregardDefault?: boolean;
}
