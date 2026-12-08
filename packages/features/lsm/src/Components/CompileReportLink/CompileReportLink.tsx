import React, { useContext } from "react";
import { Link } from "react-router";
import { Button } from "@patternfly/react-core";
import { words } from "@inmanta/web-console-core";
import { DependencyContext } from "@inmanta/web-console-core/Dependency";

interface Props {
  compileId: string;

  /** The text of the link. Defaults to "Compile report". */
  label?: string;
}

/**
 * A link to the report of a compile, or just its label when the app has no compile report page
 * (that page belongs to the orchestration engine).
 *
 * @props {Props} props - The props of the component.
 *  @prop {string} compileId - The id of the compile.
 *  @prop {string} [label] - The text of the link, e.g. which kind of compile it was. Defaults to "Compile report".
 * @returns {React.FC<Props>} The link to the compile report.
 */
export const CompileReportLink: React.FC<Props> = ({
  compileId,
  label = words("events.details.compileReport"),
}) => {
  const { routeManager } = useContext(DependencyContext);

  if (!routeManager.has("CompileDetails")) {
    return <>{label}</>;
  }

  return (
    <Link
      to={{
        pathname: routeManager.getUrl("CompileDetails", { id: compileId }),
        search: location.search,
      }}
    >
      <Button variant="link" isInline>
        {label}
      </Button>
    </Link>
  );
};
