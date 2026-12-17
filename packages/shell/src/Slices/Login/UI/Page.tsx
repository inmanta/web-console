import React from "react";
import { LoginPage, ListVariant } from "@patternfly/react-core";
import logo from "@images/cut-wings.svg";
import { words } from "@inmanta/web-console-core";
import { LoginPageComponent } from "./LoginForm";

/**
 * Login component.
 * @note Used by database auth and by the local login fallback of the OIDC and JWT providers.
 * @returns {React.FC} The rendered component.
 */
export const Login: React.FC = () => {
  return (
    <LoginPage
      backgroundImgSrc={logo}
      footerListVariants={ListVariant.inline}
      loginTitle={words("login.title")}
      loginSubtitle={words("login.subtitle")}
    >
      <LoginPageComponent submitButtonText={words("login.login")} />
    </LoginPage>
  );
};
