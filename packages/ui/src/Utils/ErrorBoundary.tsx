import React, { Component, ErrorInfo, ReactNode } from "react";
import { Button, ClipboardCopy, Content } from "@patternfly/react-core";
import styled from "styled-components";
import { words } from "@inmanta/web-console-core";
import { ErrorView } from "@inmanta/web-console-ui/Components/ErrorView";

interface Props {
  children?: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

/**
 * A class component, since React has no hook for componentDidCatch.
 * See https://reactjs.org/docs/error-boundaries.html.
 */
class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error: error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Uncaught error:", error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <React.Fragment>
          <ErrorView
            ariaLabel="ErrorBoundary"
            message={this.state.error?.message || words("error.boundary.fallback")}
          ></ErrorView>
          <this.StyledClipboardContainer>
            <ClipboardCopy
              isCode
              isExpanded
              variant={"expansion"}
              isReadOnly
              hoverTip={words("copy")}
              clickTip={words("copy.feedback")}
            >
              {this.state.error?.stack || words("error.boundary.noTrace")}
            </ClipboardCopy>
            <this.StyledCenteredContainer>
              <Button variant="primary" onClick={() => location.reload()}>
                {words("error.boundary.reload")}
              </Button>
              <Content component="p">
                {words("error.boundary.support")("support@inmanta.com")}
              </Content>
            </this.StyledCenteredContainer>
          </this.StyledClipboardContainer>
        </React.Fragment>
      );
    }

    return this.props.children;
  }

  public StyledClipboardContainer = styled.div`
    max-width: 1200px;
    margin: 0 auto;
  `;
  public StyledCenteredContainer = styled.div`
    display: flex;
    align-items: center;
    gap: 10px;
    flex-direction: column;
    margin-top: 20px;
  `;
}

export default ErrorBoundary;
