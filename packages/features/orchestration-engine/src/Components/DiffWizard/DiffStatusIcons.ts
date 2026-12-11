import React from "react";
import {
  OutlinedCheckSquareIcon,
  OutlinedDotCircleIcon,
  OutlinedMinusSquareIcon,
  OutlinedPlusSquareIcon,
  OutlinedQuestionCircleIcon,
} from "@patternfly/react-icons";
import { Diff } from "@inmanta/web-console-core";

/**
 * The icon of each diff status in its label: a dot for modified, a plus for added, a minus for
 * deleted, a question mark for the statuses the diff couldn't be determined for, a check mark for
 * unmodified.
 */
export const DIFF_STATUS_ICONS: Record<Diff.Status, React.ComponentType> = {
  modified: OutlinedDotCircleIcon,
  added: OutlinedPlusSquareIcon,
  deleted: OutlinedMinusSquareIcon,
  agent_down: OutlinedQuestionCircleIcon,
  undefined: OutlinedQuestionCircleIcon,
  skipped_for_undefined: OutlinedQuestionCircleIcon,
  unmodified: OutlinedCheckSquareIcon,
};
