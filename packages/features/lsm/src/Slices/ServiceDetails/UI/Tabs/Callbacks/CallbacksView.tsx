import React from "react";
import { useGetCallbacks } from "@inmanta/web-console-core/Queries/Slices/Callback";
import { ErrorView } from "@inmanta/web-console-ui/Components/ErrorView";
import { LoadingView } from "@inmanta/web-console-ui/Components/LoadingView";
import { CallbacksTable } from "./CallbacksTable";

interface Props {
  serviceName: string;
}

/**
 * CallbacksView Component
 *
 * This component displays callbacks for a specific service entity.
 * It handles loading, error, and success states when fetching callbacks data.
 *
 * @param {Props} props - Component props
 * @param {string} props.serviceName - The service entity identifier to fetch callbacks for
 * @returns {React.FC<Props>} A component that displays callbacks table or loading/error states
 */

export const CallbacksView: React.FC<Props> = ({ serviceName }) => {
  const { data, isSuccess, isError, error, refetch } = useGetCallbacks().useOneTime();

  if (isError) {
    return <ErrorView ariaLabel="Callbacks-Error" message={error.message} retry={refetch} />;
  }

  if (isSuccess) {
    return <CallbacksTable callbacks={data} serviceName={serviceName} />;
  }

  return <LoadingView ariaLabel="Callbacks-Loading" />;
};
