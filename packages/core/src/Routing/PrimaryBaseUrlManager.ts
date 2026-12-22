import { BaseUrlManager } from "@inmanta/web-console-core";

const anchor = "/console";

export function PrimaryBaseUrlManager(origin: string, pathname: string): BaseUrlManager {
  function getBasePathname(): string {
    const normalizedPathname = pathname.replace(/\/$/, "");

    if (!normalizedPathname.includes(anchor)) {
      return anchor;
    }
    if (normalizedPathname.split(anchor).length > 2) {
      return anchor;
    }

    const [pre] = normalizedPathname.split(anchor);

    return `${pre}${anchor}`;
  }

  function getBaseUrl(forcedUrl?: string): string {
    const basePathname = getBasePathname().replace(anchor, "");

    return forcedUrl || `${origin}${basePathname}`;
  }

  return { getBasePathname, getBaseUrl };
}
