import { ReactElement } from "react";
import { Icon } from "@patternfly/react-core";
import { CubeIcon, ShieldAltIcon, TrafficLightIcon } from "@patternfly/react-icons";
import { Resource } from "@inmanta/web-console-core";

/** Status config which maps the compound state types to a displayed string output.
 * Used in the ResourcesTableRow and CompoundResourceStatus.
 */
export const statusMapping: Record<Resource.CompoundState, string> = {
  BLOCKED: "Blocked",
  NOT_BLOCKED: "Not Blocked",
  TEMPORARILY_BLOCKED: "Temporarily Blocked",
  COMPLIANT: "Compliant",
  NON_COMPLIANT: "Non Compliant",
  HAS_UPDATE: "Has Update",
  UNDEFINED: "Undefined",
  FAILED: "Failed",
  SKIPPED: "Skipped",
  SUCCESSFUL: "Successful",
  NEW: "New",
};

/** Color config which maps every compound state type to a color. */
export const colorConfig: Record<Resource.CompoundStateKey, string> = {
  blocked: "var(--pf-t--color--red--60)",
  not_blocked: "var(--pf-t--color--green--50)",
  temporarily_blocked: "var(--pf-t--color--orange--40)",
  compliant: "var(--pf-t--color--green--50)",
  non_compliant: "var(--pf-t--color--orange--40)",
  has_update: "var(--pf-t--color--blue--50)",
  undefined: "var(--pf-t--color--red--60)",
  failed: "var(--pf-t--color--red--60)",
  skipped: "var(--pf-t--color--blue--50)",
  successful: "var(--pf-t--color--green--50)",
  new: "var(--pf-t--color--gray--40)",
};

/** Maps each compound state type to a numeric priority value. */
export const statusPriority: Record<Resource.CompoundStateKey, number> = {
  not_blocked: 0,
  temporarily_blocked: 1,
  blocked: 2,
  compliant: 0,
  has_update: 1,
  undefined: 2,
  non_compliant: 3,
  successful: 0,
  skipped: 1,
  failed: 2,
  new: 3,
};

/** `default` gives the icons the neutral color; `state` gives them their colorConfig color. */
type ColorVariant = "default" | "state";

const DEFAULT_COLOR = "var(--pf-t--global--icon--color--severity--minor--default)";

/** Resolves the correct colors for every compound state Icon. */
const resolveColor = (variant: ColorVariant = "state", state?: Resource.CompoundState): string => {
  if (variant === "default") {
    return DEFAULT_COLOR;
  }

  const key = state?.toLowerCase() as Resource.CompoundStateKey | undefined;

  return key !== undefined && key in colorConfig ? colorConfig[key] : DEFAULT_COLOR;
};

/** Icons for every compound state. */
export const statusGroupIcons: Record<
  keyof Resource.CompoundStateSummary,
  (options?: { state?: Resource.CompoundState; variant?: ColorVariant }) => ReactElement
> = {
  blocked: ({ state, variant } = {}) => (
    <Icon size="heading_2xl">
      <TrafficLightIcon style={{ color: resolveColor(variant, state) }} />
    </Icon>
  ),

  compliance: ({ state, variant } = {}) => (
    <Icon size="heading_2xl">
      <ShieldAltIcon style={{ color: resolveColor(variant, state) }} />
    </Icon>
  ),

  lastHandlerRun: ({ state, variant } = {}) => (
    <Icon size="heading_2xl">
      <CubeIcon style={{ color: resolveColor(variant, state) }} />
    </Icon>
  ),
};
