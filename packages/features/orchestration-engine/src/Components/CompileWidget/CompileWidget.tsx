import React, { useContext } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { words } from "@inmanta/web-console-core";
import { DependencyContext } from "@inmanta/web-console-core/Dependency";
import { useAppAlert } from "@inmanta/web-console-core/Dependency/AppAlertContext";
import { useTriggerCompile } from "@inmanta/web-console-core/Queries/Slices/Compilation";
import { GetEnvironmentPreviewKey } from "@inmanta/web-console-core/Queries/Slices/Environment";
import { CompileWidgetView } from "./CompileWidgetView";

interface Props {
  afterTrigger?(): void;
}

/**
 * The Recompile button with its update and cleanup options. Triggers a compile of the current
 * environment, and is disabled when server compiles are turned off.
 *
 * @props {Props} props - The props of the component.
 *  @prop {function} [afterTrigger] - Called once the compile request succeeded.
 * @returns {React.FC<Props>} The compile widget.
 */
export const CompileWidget: React.FC<Props> = ({ afterTrigger }) => {
  const { environmentHandler } = useContext(DependencyContext);
  const isServerCompileEnabled = environmentHandler.useIsServerCompileEnabled();
  const env = environmentHandler.useId();
  const client = useQueryClient();
  const { notifyInfo, notifyError } = useAppAlert();

  const { mutate } = useTriggerCompile({
    onMutate: ({ update, reinstall }) => {
      notifyInfo({
        title: words("info.title"),
        message: words("common.compileWidget.toast")(update, reinstall),
        testId: "info-message",
      });
    },
    onSuccess: () => {
      client.refetchQueries({ queryKey: GetEnvironmentPreviewKey.root() });
      afterTrigger && afterTrigger();
    },
    onError: (error) => {
      notifyError({
        title: words("error.title"),
        message: error.message,
        testId: "error-message",
      });
    },
  });

  const onRecompile = (update: boolean, reinstall: boolean) => () => {
    mutate({ env, update, reinstall });
  };

  return (
    <CompileWidgetView
      onRecompile={onRecompile(false, false)}
      onUpdateAndRecompile={onRecompile(true, false)}
      onCleanupAndRecompile={onRecompile(false, true)}
      isDisabled={!isServerCompileEnabled}
      hint={
        isServerCompileEnabled ? undefined : words("common.compileWidget.compilationDisabled.hint")
      }
    />
  );
};
