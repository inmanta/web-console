import { UrlManager } from "@inmanta/web-console-core";

export function DummyUrlManager(): UrlManager {
  const notImplemented = (): never => {
    throw new Error("Method not implemented.");
  };

  return {
    getApiUrl: notImplemented,
    getDocumentationLink: notImplemented,
    getLSMAPILink: notImplemented,
    getGeneralAPILink: notImplemented,
  };
}
