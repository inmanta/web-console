// Loads the words of the shared components into WordsRegistry: this package uses them, and with
// project references a package only sees the declaration merging of the files it imports.
import type {} from "@inmanta/web-console-ui/messages";

/**
 * The English messages of the shell: the app frame, the header, the sidebar, login and the pages of the shell.
 */
export const shellMessages = {
  /**
   * Error related text
   */
  "notFound.title": "404: We couldn't find that page",
  "notFound.home": "Go home",

  /**
   * Features loaded at runtime
   */
  "runtimeFeatures.versionMismatch.title": (id: string) => `${id} version mismatch`,
  "runtimeFeatures.versionMismatch.message": (id: string, version: string, appVersion: string) =>
    `The ${id} is version ${version}, but the web console is version ${appVersion}, so the ${id} isn't available. Install the ${id} of version ${appVersion}.`,

  /**
   * Dashboard
   */
  "dashboard.documentation.tooltip": "Documentation",
  "dashboard.apiActions.tooltip": "Developer Tools",
  "dashboard.apiActions.restApi": "REST API / Swagger",
  "dashboard.status_page.tooltip": "Status page",
  "dashboard.notifications.tooltip": "Show notifications",

  /**
   * Environment controls
   */
  "environment.resume.button": "Resume",
  "environment.halt.button": "STOP",
  "environment.resume.tooltip": "Resume all halted operations in the current environment",
  "environment.halt.button.tooltip":
    "Emergency stop to halt all operations in the current environment",
  "environment.halt.title": "Halt environment",
  "environment.halt.details":
    "Are you sure you want to initiate an emergency stop and halt all operations in the current environment?",
  "environment.halt.label": "Operations halted",
  "environment.resume.title": "Resume environment",
  "environment.resume.details":
    "Are you sure you want to resume all operations in the current environment?",

  /**
   * Environment switcher
   */
  "environmentSwitcher.environments": "Environments",
  "environmentSwitcher.search.placeholder": "Search by name or project",
  "environmentSwitcher.create.button": "Create new environment",
  "environmentSwitcher.manageProjects.button": "Manage projects",
  "environmentSwitcher.noEnvironments": "No environments available",
  "environmentSwitcher.signedInAs": "Signed in as: ",

  /**
   * Manage projects
   */
  "manageProjects.title": "Manage projects",
  "manageProjects.description":
    "Projects group related environments. Deleting a project is permanent.",
  "manageProjects.callout.title": "Note",
  "manageProjects.callout": "A project can only be deleted once it has ",
  "manageProjects.callout.bold": "no environments",
  "manageProjects.callout.suffix": ". Delete its environments first to unlock the action.",
  "manageProjects.environments.count": (n: number) => `${n} environment${n === 1 ? "" : "s"}`,
  "manageProjects.environments.remain": (n: number) =>
    `${n} environment${n === 1 ? "" : "s"} remaining`,
  "manageProjects.environments.empty": "empty",
  "manageProjects.delete.confirm.button": "Confirm delete",
  "manageProjects.delete.cancel.button": "Cancel",
  "manageProjects.delete.confirm.warning": "This action cannot be undone.",
  "manageProjects.close.button": "Close",

  /**
   * Page frame
   */
  "pageFrame.noEnvironments.toast.title": "No environments available",
  "pageFrame.noEnvironments.toast.message": "You were redirected to create an environment.",

  /**
   * Navigation related text
   */
  "navigation.environment": "Environment",
  "navigation.lifecycleServiceManager": "Lifecycle Service Manager",
  "navigation.resourceManager": "Resource Manager",
  "navigation.orchestrationEngine": "Orchestration Engine",

  /**
   * Status
   */
  "status.title": "Orchestrator Status",
  "status.route.label": "Status",
  "status.description":
    "The status of the orchestration server, loaded extensions and active components.",
  "status.supportArchive.action.download": "Download support archive",
  "status.supportArchive.action.download.error": "Failed to download support archive",
  "status.supportArchive.action.downloading": "Fetching support data",
  "status.supportArchive.action.downloading.error":
    "Something went wrong with downloading the support archive",

  /**
   * Notification
   */
  "notification.read": "Mark as read",
  "notification.unread": "Mark as unread",
  "notification.center.title": "Notification Center",
  "notification.center.empty": "No notifications found",
  "notification.severity.placeholder": "Severity...",
  "notification.message.placeholder": "Message...",
  "notification.title.placeholder": "Title...",
  "notification.filters.severity": "Severity",
  "notification.filters.read": "Read",
  "notification.filters.read.read": "Read",
  "notification.filters.read.unread": "Unread",
  "notification.filters.title": "Title",
  "notification.drawer.showAll": "Show all notifications",
  "notification.drawer.readAll": "Mark all as read",
  "notification.drawer.clearAll": "Clear all",
  "notification.drawer.clear": "Clear",

  /**
   * Common
   */
  "common.environment.select": "Select an environment",

  /**
   * Login
   */
  "login.subtitle": "Enter your credentials",
  "login.login": "Log in",
};

type ShellMessages = typeof shellMessages;

declare module "@inmanta/web-console-core/I18n/words" {
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  interface WordsRegistry extends ShellMessages {}
}
