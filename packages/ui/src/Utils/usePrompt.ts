import { useCallback, useEffect } from "react";
import { BlockerFunction, useBlocker } from "react-router";

const promptOnEveryNavigation: BlockerFunction = () => true;

/**
 * While `when` is true, asks the user to confirm `message` before they leave the current screen.
 * `shouldPrompt` picks the navigations that ask, such as only a pathname change; by default every
 * navigation asks.
 */
export function usePrompt(
  message: string,
  when = true,
  shouldPrompt: BlockerFunction = promptOnEveryNavigation
) {
  const blocker: BlockerFunction = useCallback(
    (navigation) => {
      if (when && shouldPrompt(navigation)) {
        return !window.confirm(message);
      }

      return false;
    },
    [message, when, shouldPrompt]
  );

  useBlocker(blocker);

  useEffect(() => {
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      if (when) {
        event.preventDefault();

        /**returnValue is a legacy feature, and best practice is to trigger the dialog by invoking Event.preventDefault() on the BeforeUnloadEvent object,
         * while also setting returnValue to support legacy cases. See the beforeunload event reference for detailed up-to-date guidance.
         */
        event.returnValue = message;
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [message, when]);
}
