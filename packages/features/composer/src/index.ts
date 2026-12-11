import { EyeIcon } from "@patternfly/react-icons/dist/esm/icons/eye-icon";
import { PlusIcon } from "@patternfly/react-icons/dist/esm/icons/plus-icon";
import { ToolsIcon } from "@patternfly/react-icons/dist/esm/icons/tools-icon";
import {
  FeatureModule,
  InstanceLinkContext,
  LinkAction,
  OrchestratorProvider,
  words,
} from "@inmanta/web-console-core";
import * as InstanceComposer from "@inmanta/web-console-feature-composer/Slices/InstanceComposer/Core/Route";
import * as InstanceComposerEditor from "@inmanta/web-console-feature-composer/Slices/InstanceComposerEditor/Core/Route";
import * as InstanceComposerViewer from "@inmanta/web-console-feature-composer/Slices/InstanceComposerViewer/Core/Route";
import { composerMessages } from "./messages";

const isComposerEnabled = (orchestratorProvider: OrchestratorProvider) =>
  orchestratorProvider.isComposerEnabled();

/**
 * The composer's links for an instance, the same in the inventory row menu and on the instance
 * details page.
 */
const instanceActions: LinkAction<InstanceLinkContext>[] = [
  {
    id: "edit-composer",
    getLabel: () => words("instanceComposer.editButton"),
    icon: ToolsIcon,
    getUrl: (routeManager, { service, instanceId }) =>
      routeManager.getUrl("InstanceComposerEditor", { service, instanceId }),
    isVisible: isComposerEnabled,
    isDisabled: ({ editDisabled }) => editDisabled,
  },
  {
    id: "show-composer",
    getLabel: () => words("instanceComposer.showButton"),
    icon: EyeIcon,
    getUrl: (routeManager, { service, instanceId }) =>
      routeManager.getUrl("InstanceComposerViewer", { service, instanceId }),
    isVisible: isComposerEnabled,
  },
];

/**
 * The Instance Composer. Its pages pull in the canvas libraries, so they are not preloaded: they are only
 * fetched when a composer route is opened.
 */
export const composerFeature: FeatureModule = {
  id: "composer",
  version: APP_VERSION,
  messages: composerMessages,
  licensedFeature: "ui.ui",
  preload: false,
  routes: [
    {
      route: InstanceComposer.route,
      page: () =>
        import("@inmanta/web-console-feature-composer/Slices/InstanceComposer/UI").then(
          (module) => module.InstanceComposerPage
        ),
    },
    {
      route: InstanceComposerEditor.route,
      page: () =>
        import("@inmanta/web-console-feature-composer/Slices/InstanceComposerEditor/UI").then(
          (module) => module.InstanceComposerEditorPage
        ),
    },
    {
      route: InstanceComposerViewer.route,
      page: () =>
        import("@inmanta/web-console-feature-composer/Slices/InstanceComposerViewer/UI").then(
          (module) => module.InstanceComposerViewerPage
        ),
    },
  ],
  contributions: {
    "inventory.addInstance.actions": [
      {
        id: "add-instance-composer-button",
        getLabel: () => words("inventory.addInstance.composerButton"),
        icon: PlusIcon,
        getUrl: (routeManager, { service }) => routeManager.getUrl("InstanceComposer", { service }),
        isVisible: isComposerEnabled,
      },
    ],
    "inventory.row.actions": instanceActions,
    "instance.actions": instanceActions,
  },
};
