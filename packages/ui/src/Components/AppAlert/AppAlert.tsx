import React from "react";
import { Alert, AlertVariant, AlertActionCloseButton, AlertProps } from "@patternfly/react-core";
import styled from "styled-components";

export interface AppAlertProps extends AlertProps {
  /** Optional message body */
  message?: string | null;

  /** Callback invoked when the alert close button is clicked */
  onClose?: () => void;

  /** Optional data-testid for alert component */
  testId?: string;

  /** Limits the alert's width to its content. */
  isLimitedWidth?: boolean;
}

/**
 * Can render either inline alerts (`isInline=true`) or toast-style alerts (`isInline=false`).
 * @returns React element displaying an alert
 */

export const AppAlert: React.FC<AppAlertProps> = ({
  message,
  variant = AlertVariant.danger,
  isInline = false,
  testId = "ToastAlert",
  isLimitedWidth = false,
  children,
  onClose,
  ...rest
}) => {
  return (
    <Alert
      data-testid={testId}
      variant={variant}
      isInline={isInline}
      actionClose={
        onClose && <AlertActionCloseButton onClose={onClose} data-testid={`${testId}-close`} />
      }
      style={{
        width: isLimitedWidth ? "fit-content" : undefined,
      }}
      // Toasts get their live region from AppAlertProvider's AlertGroup.
      isLiveRegion={isInline}
      {...rest}
    >
      {!!message && <StyledToastMessage>{message}</StyledToastMessage>}
      {children}
    </Alert>
  );
};

const StyledToastMessage = styled.span`
  white-space: pre-line;
`;
