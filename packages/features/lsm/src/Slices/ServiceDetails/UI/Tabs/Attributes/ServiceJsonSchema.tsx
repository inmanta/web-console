import React from "react";
import { Language } from "@patternfly/react-code-editor";
import { useGetJSONSchema } from "@inmanta/web-console-core/Queries/Slices/ServiceInstance";
import { CodeEditor } from "@inmanta/web-console-ui/Components/CodeEditor";
import { ErrorView } from "@inmanta/web-console-ui/Components/ErrorView";
import { LoadingView } from "@inmanta/web-console-ui/Components/LoadingView";

interface Props {
  serviceName: string;
}

/**
 * The JSON schema of a service entity as the API sends it, in a read-only code editor that fills
 * the height of its parent. It fetches the schema when it mounts.
 *
 * @props {Props} props - The component props
 *  @prop {string} serviceName - The name of the service whose JSON schema shows
 *
 * @returns {React.FC<Props>} The JSON schema
 */
export const ServiceJsonSchema: React.FC<Props> = ({ serviceName }) => {
  const { data, isSuccess, isError, error, refetch } = useGetJSONSchema(serviceName).useOneTime();

  if (isError) {
    return (
      <ErrorView message={error.message} retry={refetch} ariaLabel="ServiceJsonSchema-Error" />
    );
  }

  if (isSuccess) {
    return (
      <CodeEditor code={JSON.stringify(data, null, 2)} language={Language.json} height="100%" />
    );
  }

  return <LoadingView ariaLabel="ServiceJsonSchema-Loading" />;
};
