import React from "react";
import { useGetEnvironmentSettings } from "@inmanta/web-console-core/Queries/Slices/Environment";
import { ErrorView } from "@inmanta/web-console-ui/Components/ErrorView";
import { LoadingView } from "@inmanta/web-console-ui/Components/LoadingView";
import { ConfigurationEditor } from "./ConfigurationEditor";

interface Props {
  environmentId: string;
  onUnsavedChangeCountChange: (count: number) => void;
}

/**
 * The Configuration tab of the Settings page: the environment settings, edited as a draft.
 *
 * @props {Props} props - The props of the component.
 *  @prop {string} environmentId - The id of the environment.
 *  @prop {function} onUnsavedChangeCountChange - Called with the number of unsaved changes when
 *    it changes, and with 0 when the tab closes.
 * @returns {React.FC<Props>} The Configuration tab.
 */
export const Tab: React.FC<Props> = ({ environmentId, onUnsavedChangeCountChange }) => {
  const { data, isSuccess, isError, error, refetch } =
    useGetEnvironmentSettings(environmentId).useOneTime();

  if (isError) {
    return (
      <ErrorView message={error.message} retry={refetch} ariaLabel="EnvironmentSettings-Error" />
    );
  }

  if (isSuccess) {
    return (
      <ConfigurationEditor
        key={environmentId}
        settings={data}
        onUnsavedChangeCountChange={onUnsavedChangeCountChange}
      />
    );
  }

  return <LoadingView ariaLabel="EnvironmentSettings-Loading" />;
};
