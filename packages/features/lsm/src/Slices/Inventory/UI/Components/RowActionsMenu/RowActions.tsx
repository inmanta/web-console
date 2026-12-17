import React, { useContext } from "react";
import {
  Divider,
  MenuToggle,
  Dropdown,
  MenuToggleElement,
  DropdownList,
} from "@patternfly/react-core";
import { CopyIcon, EllipsisVIcon, FileMedicalAltIcon, ToolsIcon } from "@patternfly/react-icons";
import { ParsedNumber, words } from "@inmanta/web-console-core";
import { DependencyContext, useVisibleLinkActions } from "@inmanta/web-console-core/Dependency";
import {
  DeleteAction,
  DestroyAction,
} from "@inmanta/web-console-feature-lsm/Components/InstanceActions";
import { DropdownItemLink } from "@inmanta/web-console-ui/Components/Link";

interface InstanceActionsProps {
  instanceId: string;
  serviceIdentityValue: string | undefined;
  serviceName: string;
  serviceTitle: string;
  editDisabled: boolean;
  deleteDisabled: boolean;
  deleteWebConfirm?: string;
  diagnoseDisabled: boolean;
  instanceVersion: ParsedNumber;
}

export const RowActions: React.FunctionComponent<InstanceActionsProps> = ({
  instanceId,
  serviceIdentityValue,
  serviceName,
  serviceTitle,
  editDisabled,
  deleteDisabled,
  deleteWebConfirm,
  diagnoseDisabled,
  instanceVersion,
}) => {
  const { routeManager, environmentHandler } = useContext(DependencyContext);
  const isExpertModeEnabled = environmentHandler.useIsExpertModeEnabled();
  const displayIdentity = serviceIdentityValue ?? instanceId;

  const [isOpen, setIsOpen] = React.useState(false);

  const actions = useVisibleLinkActions("inventory.row.actions");
  const context = { service: serviceName, instanceId, editDisabled };

  const onToggleClick = () => {
    setIsOpen(!isOpen);
  };

  const toggle = (toggleRef: React.Ref<MenuToggleElement>) => (
    <MenuToggle
      ref={toggleRef}
      aria-label="row actions toggle"
      variant="plain"
      onClick={onToggleClick}
      isExpanded={isOpen}
      icon={<EllipsisVIcon />}
    />
  );

  return (
    <Dropdown
      id={`menu-${instanceId}`}
      data-testid={`menu-${instanceId}`}
      toggle={toggle}
      onOpenChange={(isOpen: boolean) => setIsOpen(isOpen)}
      onSelect={() => setIsOpen(false)}
      shouldFocusToggleOnSelect
      isOpen={isOpen}
      popperProps={{ position: "right" }}
    >
      <DropdownList>
        <DropdownItemLink
          itemId="diagnose"
          pathname={routeManager.getUrl("Diagnose", {
            service: serviceName,
            instanceId,
          })}
          icon={<FileMedicalAltIcon />}
          isDisabled={diagnoseDisabled}
        >
          {words("inventory.statustab.diagnose")}
        </DropdownItemLink>
        {actions.map(({ id, getLabel, icon: Icon, getUrl, isDisabled }) => (
          <DropdownItemLink
            key={id}
            itemId={id}
            pathname={getUrl(routeManager, context)}
            icon={<Icon />}
            isDisabled={isDisabled?.(context) ?? false}
          >
            {getLabel()}
          </DropdownItemLink>
        ))}
        <DropdownItemLink
          itemId="edit"
          pathname={routeManager.getUrl("EditInstance", {
            service: serviceName,
            instanceId,
          })}
          icon={<ToolsIcon />}
          isDisabled={editDisabled}
        >
          {words("inventory.editInstance.button")}
        </DropdownItemLink>
        <DropdownItemLink
          itemId="duplicate"
          pathname={routeManager.getUrl("DuplicateInstance", {
            service: serviceName,
            instanceId,
          })}
          icon={<CopyIcon />}
        >
          {words("inventory.duplicateInstance.button")}
        </DropdownItemLink>

        <Divider component="li" />
        <DeleteAction
          instanceId={instanceId}
          serviceName={serviceName}
          instanceVersion={instanceVersion}
          displayIdentity={displayIdentity}
          serviceTitle={serviceTitle}
          isDisabled={deleteDisabled}
          webConfirm={deleteWebConfirm}
        />
        {isExpertModeEnabled && (
          <DestroyAction
            instanceId={instanceId}
            serviceName={serviceName}
            instanceVersion={instanceVersion}
            displayIdentity={displayIdentity}
            serviceTitle={serviceTitle}
          />
        )}
      </DropdownList>
    </Dropdown>
  );
};
