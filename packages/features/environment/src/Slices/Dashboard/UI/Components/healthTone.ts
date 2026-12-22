import { IconTone } from "@inmanta/web-console-feature-environment/Components/IconBadge";
import { HealthStatus } from "./EnvironmentHealth/StatusIndicator";

/**
 * Maps EnvironmentHealthRow's healthy/attention/danger vocabulary onto IconTone, so cards that
 * derive a HealthStatus can color their title icon consistently with the top health row.
 */
export const HEALTH_TONE: Record<HealthStatus, IconTone> = {
  healthy: "success",
  attention: "warning",
  danger: "danger",
};
