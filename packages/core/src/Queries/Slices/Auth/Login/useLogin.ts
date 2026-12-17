import { useMutation } from "@tanstack/react-query";
import { usePostWithoutEnv } from "@inmanta/web-console-core/Queries/Helpers";

interface LoginResponse {
  data: {
    token: string;
    user: {
      username: string;
      auth_method: string;
    };
    // Lifetime of the token in seconds, or null when it does not expire.
    expires_in: number | null;
  };
}

interface LoginBody {
  username: string;
  password: string;
}

/**
 * Custom hook for performing user login mutation for database authentication - for keycloak head to keycloak.js library.
 * @returns The mutation result.
 */
export const useLogin = () => {
  const post = usePostWithoutEnv({ expectResponseBody: true })<LoginBody, LoginResponse>;

  return useMutation<LoginResponse, Error, LoginBody>({
    mutationFn: (body) => post("/api/v2/login", body),
  });
};
