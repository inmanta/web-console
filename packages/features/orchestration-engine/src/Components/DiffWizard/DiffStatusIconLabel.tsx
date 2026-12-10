import React from "react";
import { Label } from "@patternfly/react-core";
import { Diff } from "@inmanta/web-console-core";
import { DIFF_STATUS_ICONS, DIFF_STATUS_LABEL_COLORS } from "./types";

/**
 * The diff status of a resource as a compact colored label with its icon, like a plus for added.
 * Screen readers skip it, so it goes next to the full status name or under a header that has it.
 *
 * @prop {Diff.Status} status - The diff status of the resource
 *
 * @returns {React.FC<{ status: Diff.Status }>} The status icon label
 */
export const DiffStatusIconLabel: React.FC<{ status: Diff.Status }> = ({ status }) => {
  const StatusIcon = DIFF_STATUS_ICONS[status];

  return (
    <Label isCompact color={DIFF_STATUS_LABEL_COLORS[status]} aria-hidden>
      <StatusIcon />
    </Label>
  );
};
