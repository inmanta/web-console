import { RepositoryLocation } from "./types";

/**
 * Gets the initials shown in place of a missing environment icon: the first letter of the first
 * two words of the name, where words are split on dashes, underscores and spaces.
 *
 * @example
 * getEnvironmentInitials("product-access_project") // "PA"
 */
export const getEnvironmentInitials = (environmentName: string): string => {
  const words = environmentName.split(/[-_\s]+/).filter((word) => word !== "");

  return words
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join("");
};

/**
 * Gets the host and path of a model repository from its URL, either a URL with a scheme
 * (https://, ssh://) or the scp-like form of git (user@host:path). Returns null when the URL has
 * neither form, such as a local path.
 *
 * @example
 * getRepositoryLocation("git@code.inmanta.com:infra/project.git")
 * // { host: "code.inmanta.com", path: "infra/project" }
 */
export const getRepositoryLocation = (repositoryUrl: string): RepositoryLocation | null => {
  const url = repositoryUrl.trim();

  if (url.includes("://")) {
    if (!URL.canParse(url)) {
      return null;
    }

    const parsedUrl = new URL(url);
    const path = removeGitSuffix(parsedUrl.pathname.replace(/^\/+/, ""));

    if (parsedUrl.host === "" || path === "") {
      return null;
    }

    return { host: parsedUrl.host, path };
  }

  const scpLikeMatch = /^(?:[^@/]+@)?([^:/]+):(.+)$/.exec(url);

  if (!scpLikeMatch) {
    return null;
  }

  return { host: scpLikeMatch[1], path: removeGitSuffix(scpLikeMatch[2]) };
};

const removeGitSuffix = (path: string): string => path.replace(/\.git$/, "");
