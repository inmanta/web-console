import { useCallback, useEffect } from "react";
import { useBlocker } from "react-router";

/**
 * Prompts the user with an Alert before they leave the current screen.
 *
 * @param  message
 * @param  when
 */
export function usePrompt(message: string, when = true) {
  const blocker = useCallback(() => {
    if (when) {
      return !window.confirm(message);
    }

    return false;
  }, [message, when]);

  useBlocker(blocker);

  useEffect(() => {
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      if (when) {
        event.preventDefault();

        // Legacy browsers show the dialog only when returnValue is set.
        event.returnValue = message;
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [message, when]);
}
