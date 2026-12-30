import React, { useContext } from "react";
import { NavLink } from "react-router";
import { Label, NavItem, Tooltip } from "@patternfly/react-core";
import { LockIcon } from "@patternfly/react-icons";
import { words } from "@inmanta/web-console-core";
import { DependencyContext } from "@inmanta/web-console-core/Dependency";
import { SearchHelper } from "@inmanta/web-console-core/Routing";
import { BlinkingDot } from "@inmanta/web-console-ui/Components/BlinkingDot";

interface Label {
  label: string;
}

interface Url {
  url: string;
}

interface Link extends Label, Url {
  id: string;
  external: boolean;
  locked: boolean;
  statusIndication: boolean;
  isActive?: boolean;
}

export const NavigationItem: React.FC<Link> = ({
  id,
  label,
  url,
  external,
  locked,
  statusIndication,
  isActive,
}) => {
  if (locked) {
    return <LockedItem label={label} key={id} />;
  }

  if (external) {
    return <ExternalItem label={label} url={url} key={id} />;
  }

  if (statusIndication) {
    return <CompileReportItem label={label} url={url} key={id} />;
  }

  return <RegularItem key={id} label={label} url={url} isActive={isActive} />;
};

const RegularItem: React.FC<Label & Url & { isActive?: boolean }> = ({ label, url, isActive }) => (
  <NavItem
    itemId={label}
    isActive={isActive}
    className={isActive ? "pf-m-current" : undefined}
    aria-current={isActive ? "page" : undefined}
  >
    <NavLink
      aria-label="Sidebar-Navigation-Item"
      aria-current={isActive ? "page" : undefined}
      to={{
        pathname: url,
        search: new SearchHelper().keepEnvOnly(location.search),
      }}
      end
    >
      {label}
    </NavLink>
  </NavItem>
);

const LockedItem: React.FC<Label> = ({ label }) => (
  <NavItem
    itemId={label}
    disabled
    preventDefault
    icon={
      <Tooltip content={words("navigation.locked.tooltip")} position="right">
        <LockIcon />
      </Tooltip>
    }
  >
    {label}
  </NavItem>
);

const ExternalItem: React.FC<Label & Url & { isActive?: boolean }> = ({ label, url, isActive }) => (
  <NavItem
    itemId={label}
    isActive={isActive}
    className={isActive ? "pf-m-current" : undefined}
    aria-current={isActive ? "page" : undefined}
  >
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      aria-label="Sidebar-Navigation-Item-External"
      aria-current={isActive ? "page" : undefined}
    >
      {label}
    </a>
  </NavItem>
);

const CompileReportItem: React.FC<Label & Url & { isActive?: boolean }> = ({
  label,
  url,
  isActive,
}) => {
  const { environmentHandler } = useContext(DependencyContext);
  const isCompiling = environmentHandler.useIsCompiling();

  return (
    <NavItem
      itemId={label}
      isActive={isActive}
      className={isActive ? "pf-m-current" : undefined}
      aria-current={isActive ? "page" : undefined}
    >
      <NavLink
        to={{
          pathname: url,
          search: new SearchHelper().keepEnvOnly(location.search),
        }}
        end
        aria-label="Sidebar-Navigation-Item"
        aria-current={isActive ? "page" : undefined}
      >
        {label}
        {isCompiling && (
          <Tooltip
            key={"ongoing-compilation-tooltip"}
            content={words("navigation.compiling.tooltip")}
          >
            <BlinkingDot role="presentation" aria-label="CompileReportsIndication" />
          </Tooltip>
        )}
      </NavLink>
    </NavItem>
  );
};
