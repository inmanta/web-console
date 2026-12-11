import React from "react";
import {
  CheckSquareIcon,
  DotCircleIcon,
  MinusSquareIcon,
  PlusSquareIcon,
  QuestionCircleIcon,
} from "@patternfly/react-icons";
import { Diff } from "@inmanta/web-console-core";

/**
 * The icon of each diff status: a dot for modified, a plus for added, a minus for deleted, a
 * question mark for the statuses the diff couldn't be determined for, a check mark for unmodified.
 */
export const DIFF_STATUS_ICONS: Record<Diff.Status, React.ComponentType> = {
  modified: DotCircleIcon,
  added: PlusSquareIcon,
  deleted: MinusSquareIcon,
  agent_down: QuestionCircleIcon,
  undefined: QuestionCircleIcon,
  skipped_for_undefined: QuestionCircleIcon,
  unmodified: CheckSquareIcon,
};
