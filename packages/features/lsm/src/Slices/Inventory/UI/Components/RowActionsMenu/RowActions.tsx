import React, { useContext } from "react";
import {
  Divider,
  MenuToggle,
  Dropdown,
  MenuToggleElement,
  DropdownList,
  DropdownItem,
} from "@patternfly/react-core";
import { CopyIcon, EllipsisVIcon, FileMedicalAltIcon, ToolsIcon } from "@patternfly/react-icons";
import { ParsedNumber, words } from "@inmanta/web-console-core";
import { DependencyContext, useVisibleLinkActions } from "@inmanta/web-console-core/Dependency";
import {
  DeleteAction,
  DestroyAction,
} from "@inmanta/web-console-feature-lsm/Components/InstanceActions";
import { Link } from "@inmanta/web-console-ui/Components/Link";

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
        <Link
          variant="plain"
          pathname={routeManager.getUrl("Diagnose", {
            service: serviceName,
            instanceId,
          })}
          isDisabled={diagnoseDisabled}
        >
          <DropdownItem
            itemId="diagnose"
            isDisabled={diagnoseDisabled}
            icon={<FileMedicalAltIcon />}
          >
            {words("inventory.statustab.diagnose")}
          </DropdownItem>
        </Link>
        {actions.map(({ id, getLabel, icon: Icon, getUrl, isDisabled }) => {
          const disabled = isDisabled?.(context) ?? false;

          return (
            <Link
              key={id}
              variant="plain"
              pathname={getUrl(routeManager, context)}
              isDisabled={disabled}
            >
              <DropdownItem itemId={id} isDisabled={disabled} icon={<Icon />}>
                {getLabel()}
              </DropdownItem>
            </Link>
          );
        })}
        <Link
          variant="plain"
          pathname={routeManager.getUrl("EditInstance", {
            service: serviceName,
            instanceId,
          })}
          isDisabled={editDisabled}
        >
          <DropdownItem itemId="edit" isDisabled={editDisabled} icon={<ToolsIcon />}>
            {words("inventory.editInstance.button")}
          </DropdownItem>
        </Link>

        <Link
          variant="plain"
          pathname={routeManager.getUrl("DuplicateInstance", {
            service: serviceName,
            instanceId,
          })}
        >
          <DropdownItem itemId="duplicate" icon={<CopyIcon />}>
            {words("inventory.duplicateInstance.button")}
          </DropdownItem>
        </Link>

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
