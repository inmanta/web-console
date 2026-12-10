import React from "react";
import { EmptyState, EmptyStateBody } from "@patternfly/react-core";
import { CheckCircleIcon } from "@patternfly/react-icons";
import { words } from "@inmanta/web-console-core";

/**
 * Says a finished dry run is compliant: every resource of its report is unmodified.
 *
 * @returns {React.FC} The compliant empty state
 */
export const CompliantView: React.FC = () => (
  <EmptyState
    headingLevel="h2"
    icon={CheckCircleIcon}
    status="success"
    titleText={words("desiredState.complianceCheck.compliant.title")}
    aria-label="ComplianceCheck-Compliant"
  >
    <EmptyStateBody>{words("desiredState.complianceCheck.compliant.message")}</EmptyStateBody>
  </EmptyState>
);
