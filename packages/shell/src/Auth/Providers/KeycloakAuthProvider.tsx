import React, { useEffect } from "react";
import { Bullseye } from "@patternfly/react-core";
import { useKeycloak, ReactKeycloakProvider } from "@react-keycloak/web";
import Keycloak from "keycloak-js";
import { AuthContext } from "@inmanta/web-console-core/Auth/AuthContext";
import { KeycloakAuthConfig } from "@inmanta/web-console-core/Auth/types";
import { Spinner } from "@inmanta/web-console-ui/Components/Spinner";

/**
 * Passes the keycloak-js instance to our auth context. It renders inside ReactKeycloakProvider,
 * because useKeycloak only reads the instance one level below that provider.
 */
const KeycloakProvider: React.FC<React.PropsWithChildren> = ({ children }) => {
  const { keycloak } = useKeycloak();

  const getUser = (): string | null => {
    return keycloak && keycloak.profile && keycloak.profile.username
      ? keycloak.profile.username
      : null;
  };

  const logout = (): void => {
    keycloak.logout();
  };

  const login = (): void => {
    keycloak.clearToken();
    keycloak.login();
  };

  const getToken = (): string | null => {
    return keycloak.token || null;
  };
  const isDisabled = () => !getUser();

  // Has no database local login fallback; deployments that need it use "oidc-generic".
  const isDatabaseSession = () => false;

  useEffect(() => {
    if (keycloak && !keycloak.profile) {
      keycloak.loadUserProfile();
    }
    /* eslint-disable-next-line react-hooks/exhaustive-deps */
  }, [keycloak.authenticated]);

  return (
    <AuthContext.Provider
      value={{
        getUser,
        getToken,
        login,
        logout,
        isDisabled,
        isDatabaseSession,
        updateUser: (_user: string, _token: string) => {},
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

interface Props {
  config: KeycloakAuthConfig;
}

/**
 * Keycloak-specific auth provider using keycloak-js with implicit flow.
 *
 * @deprecated This provider is kept for backwards compatibility with existing
 * Keycloak deployments that use implicit flow (response_type "token"). New
 * deployments should use OidcAuthProvider (method: "oidc-generic") which
 * supports authorization code flow with PKCE via oidc-client-ts.
 */
export const KeycloakAuthProvider: React.FC<React.PropsWithChildren<Props>> = ({
  children,
  config,
}) => {
  const keycloakInstance = new Keycloak(config);

  return (
    <ReactKeycloakProvider
      authClient={keycloakInstance}
      initOptions={{
        onLoad: "login-required",
        checkLoginIframe: false,
        flow: "implicit",
      }}
      LoadingComponent={
        <Bullseye>
          <Spinner size={56} />
        </Bullseye>
      }
    >
      <KeycloakProvider>{children}</KeycloakProvider>
    </ReactKeycloakProvider>
  );
};
