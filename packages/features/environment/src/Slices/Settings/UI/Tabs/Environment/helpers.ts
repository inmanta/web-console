import { words } from "@inmanta/web-console-core";
import { RepositoryLocation } from "./types";

/**
 * Formats a model repository URL for display, trimmed and with its credentials masked: the
 * password, or on http(s) a lone user name, which is then an access token, and every query
 * parameter value, which can hold a token too. Other URLs, such as the scp-like form of git
 * (user@host:path), are only trimmed.
 *
 * @example
 * formatRepositoryUrlWithMaskedCredentials("https://deploy:secret@github.com/inmanta/project.git")
 * // "https://deploy:***@github.com/inmanta/project.git"
 */
export const formatRepositoryUrlWithMaskedCredentials = (repositoryUrl: string): string => {
  const url = repositoryUrl.trim();
  const urlMatch = /^([a-z][a-z\d+.-]*):\/\/(?:([^/?#]*)@)?([^?#]*)(?:\?([^#]*))?(.*)$/i.exec(url);

  if (!urlMatch) {
    return url;
  }

  const [, scheme, userinfo, hostAndPath, query, fragment] = urlMatch;
  const maskedCredentials = words("settings.environment.repository.maskedCredentials");
  let maskedUrl = `${scheme}://`;

  if (userinfo !== undefined) {
    const passwordStart = userinfo.indexOf(":");
    let maskedUserinfo = userinfo;

    if (passwordStart !== -1) {
      maskedUserinfo = `${userinfo.slice(0, passwordStart)}:${maskedCredentials}`;
    } else if (/^https?$/i.test(scheme)) {
      maskedUserinfo = maskedCredentials;
    }

    maskedUrl += `${maskedUserinfo}@`;
  }

  maskedUrl += hostAndPath;

  if (query !== undefined) {
    maskedUrl += `?${query.replace(/=[^&]*/g, `=${maskedCredentials}`)}`;
  }

  return maskedUrl + fragment;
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

  return { host: scpLikeMatch[1], path: removeGitSuffix(scpLikeMatch[2].replace(/^\/+/, "")) };
};

const removeGitSuffix = (path: string): string => path.replace(/\.git$/, "");
