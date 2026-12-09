import { useContext } from "react";
import { useMutation } from "@tanstack/react-query";
import { words } from "@inmanta/web-console-core";
import { DependencyContext } from "@inmanta/web-console-core/Dependency";
import { useGet } from "@inmanta/web-console-core/Queries/Helpers";

interface RawResponse {
  content?: string;
  message?: string;
}

/**
 * A mutation that fetches a file from the server when it runs, and resolves to its content.
 * @param fileId - The ID of the file to fetch.
 * @returns The mutation result, with the file content as its data.
 */
export const useFetchFile = (fileId: string) => {
  const { environmentHandler } = useContext(DependencyContext);
  const env = environmentHandler.useId();
  const sanitizeFileId = (fileId: string): string => {
    return window.encodeURIComponent(fileId);
  };
  const get = useGet(env)<RawResponse>;

  return useMutation({
    mutationFn: async () => {
      const data = await get(`/api/v1/file/${sanitizeFileId(fileId)}`);

      if (typeof data.message !== "undefined") {
        return data.message;
      }

      if (typeof data.content !== "undefined") {
        // decode base64 string
        try {
          return window.atob(data.content);
        } catch (_e) {
          return data.content;
        }
      }

      return words("noData");
    },
  });
};
