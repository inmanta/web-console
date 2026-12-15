// Loads the words of the shared components into WordsRegistry: this package uses them, and with
// project references a package only sees the declaration merging of the files it imports.
import type {} from "@inmanta/web-console-ui/messages";

/**
 * The English messages of the environment feature: the home page, the dashboard and the settings.
 */
export const environmentMessages = {
  /**
   * General text
   */
  submit: "Submit",
  save: "Save",
  reset: "Reset",

  /**
   * Dashboard
   */
  "dashboard.title": "Environment Health",
  "dashboard.route.label": "Dashboard",
  "dashboard.environmentHealth.subtitle":
    "Live status across orchestration, resources, compiles and services",
  "dashboard.environmentHealth.switch": "Switch",
  "dashboard.environmentHealth.orchestratorLabel": "ORCHESTRATOR",
  "dashboard.environmentHealth.operational": "Operational",
  "dashboard.environmentHealth.status.healthy": "Healthy",
  "dashboard.environmentHealth.status.attention": "Attention",
  "dashboard.environmentHealth.status.danger": "Danger",
  "dashboard.environmentHealth.viewDetails": (title: string) => `View ${title} details`,
  "dashboard.environmentHealth.checklist.serverOk": "Server OK",
  "dashboard.environmentHealth.checklist.databaseConnected": "Database connected",
  "dashboard.environmentHealth.checklist.schedulerRunning": "Scheduler running",
  "dashboard.environmentHealth.services": "Services",
  "dashboard.environmentHealth.compiles": "Compiles",
  "dashboard.environmentHealth.agents": "Agents",
  "dashboard.environmentHealth.servicesSummary": (
    total: number,
    healthy: number,
    warning: number,
    danger: number
  ): string[] => [
    `${total} instances`,
    `${healthy} healthy`,
    `${warning} warning`,
    `${danger} danger`,
  ],
  "dashboard.environmentHealth.resourcesSummary": (
    total: number,
    failedCount: number,
    nonCompliantCount: number
  ): string[] => [
    `${total} resources`,
    `${failedCount} failed to deploy`,
    `${nonCompliantCount} non-compliant`,
  ],
  "dashboard.environmentHealth.agentsSummary": (
    total: number,
    up: number,
    down: number,
    paused: number
  ): string[] => [`${total} agents`, `${up} up`, `${down} down`, `${paused} paused`],
  "dashboard.environmentHealth.compiles.latestSucceeded": "Latest compile succeeded",
  "dashboard.environmentHealth.compiles.latestFailed": "Latest compile failed",
  "dashboard.environmentHealth.compiles.latestRunning": "Latest compile running",
  "dashboard.environmentHealth.compiles.none": "No compiles yet",
  "dashboard.compileReports.title": "Latest compile reports",
  "dashboard.compileReports.viewAll": "View all compile reports",
  "dashboard.compileReports.empty": "No compile reports yet",
  "dashboard.compileReports.running": "Running…",
  "dashboard.compileReports.queued": "Queued",
  "dashboard.compileReports.startedAgo": "started",
  "dashboard.compileReports.viewProgress": "View progress",
  "dashboard.compileReports.viewReport": "View report",
  "dashboard.orchestrator.title": "Orchestrator",
  "dashboard.orchestrator.edition": "Edition",
  "dashboard.orchestrator.license": "License",
  "dashboard.orchestrator.pythonVersion": "Python",
  "dashboard.orchestrator.postgresqlVersion": "PostgreSQL",
  "dashboard.orchestrator.licenseSummary": (isValid: boolean, expiry: string): string =>
    `${isValid ? "Valid" : "Expired"} · exp ${expiry}`,
  "dashboard.orchestrator.extensionsLabel": "EXTENSIONS",
  "dashboard.orchestrator.extensionTag": "extension",
  "dashboard.orchestrator.viewFullStatus": "Open full Orchestrator Status page",
  "dashboard.resourceManager.title": "Resource Manager",
  "dashboard.resourceManager.subtitle": "Deployment state",
  "dashboard.resourceManager.compliance.title": "Compliance",
  "dashboard.resourceManager.deployResult.title": "Deploy result",
  "dashboard.resourceManager.blocked.title": "Blocked",
  "dashboard.resourceManager.summary": "Summary",
  "dashboard.resourceManager.summaryCount": (count: number) =>
    `${count.toLocaleString()} resources`,
  "dashboard.resourceManager.deployingNow": "Deploying now",
  "dashboard.resourceManager.deployedOk": "Deployed OK",
  "dashboard.resourceManager.failed": "Failed",
  "dashboard.resourceManager.nonCompliant": "Non-compliant",
  "dashboard.orchestrationEngine.title": "Orchestration Engine",
  "dashboard.orchestrationEngine.subtitle": (days: number): string =>
    `Compile activity · last ${days} days`,
  "dashboard.orchestrationEngine.tabs.rate": "Compile rate",
  "dashboard.orchestrationEngine.tabs.time": "Compile time",
  "dashboard.orchestrationEngine.tabs.waiting": "Waiting time",
  "dashboard.orchestrationEngine.stats.compiles": "Compiles",
  "dashboard.orchestrationEngine.stats.failed": "Failed",
  "dashboard.orchestrationEngine.stats.avgCompile": "Avg compile",
  "dashboard.orchestrationEngine.stats.avgWaiting": "Avg waiting",
  "dashboard.orchestrationEngine.chart.rate.title": "Compiles per day",
  "dashboard.orchestrationEngine.chart.time.title": "Avg compile time (s)",
  "dashboard.orchestrationEngine.chart.waiting.title": "Avg waiting time (s)",
  "dashboard.orchestrationEngine.chart.xStart": (days: number): string => `${days} days ago`,
  "dashboard.orchestrationEngine.chart.xEnd": "Today",
  "dashboard.orchestrationEngine.range.last7Days": "Last 7 days",
  "dashboard.orchestrationEngine.range.last14Days": "Last 14 days",
  "dashboard.orchestrationEngine.range.last30Days": "Last 30 days",
  "dashboard.orchestrationEngine.refresh": "Refresh",

  /**
   * Environment controls
   */
  "environment.icon.upload": "Upload icon",
  "environment.icon.remove": "Remove icon",

  /**
   * Create environment
   */
  "createEnv.title": "Create environment",
  "createEnv.route.label": "Create Environment",
  "createEnv.projectName": "Project Name",
  "createEnv.repository": "Repository",
  "createEnv.repository.tooltip":
    "The URL of the repository, for example: https://code.inmanta.com/my_project.git",
  "createEnv.branch": "Branch",
  "createEnv.branch.tooltip": "The branch of the repository, for example: main",
  "createEnv.icon": "Icon",

  /**
   * Settings
   */
  "settings.title": "Settings",
  "settings.tabs.environment": "Environment",
  "settings.environment.overview.edit": "Edit environment",
  "settings.environment.overview.icon": "Icon",
  "settings.environment.overview.project": "Project Name",
  "settings.environment.overview.protected": "Protected",
  "settings.environment.overview.inProject": (projectName: string) => `Project: ${projectName}`,
  "settings.environment.overview.noDescription": "No description",
  "settings.environment.overview.nameRequired": "A name is required.",
  "settings.environment.overview.projectRequired": "A project is required.",
  "settings.environment.repository.title": "Model repository",
  "settings.environment.repository.description":
    "Where the orchestrator fetches the configuration model from when it compiles.",
  "settings.environment.repository.edit": "Edit model repository",
  "settings.environment.repository.url": "URL",
  "settings.environment.repository.branch": "Branch",
  "settings.environment.repository.location": "Location",
  "settings.environment.repository.locationValue": (host: string, path: string) =>
    `${host} · ${path}`,
  "settings.environment.repository.copyUrl": "Copy repository URL",
  "settings.environment.repository.copyBranch": "Copy branch name",
  "settings.environment.repository.nextCompile": "Changes take effect at the next compile.",
  "settings.environment.operations.title": "Operations",
  "settings.environment.operations.status": "Status",
  "settings.environment.operations.status.running": "Running",
  "settings.environment.operations.status.halted": "Halted",
  "settings.environment.operations.halt": "Halt",
  "settings.environment.operations.resume": "Resume",
  "settings.environment.operations.configuration": "Configuration",
  "settings.environment.operations.changedFromDefault": (
    changedCount: number,
    settingCount: number
  ) => `${changedCount} of ${settingCount} settings changed from default`,
  "settings.environment.operations.review": "Review",
  "settings.environment.identifiers.title": "Identifiers",
  "settings.environment.identifiers.environmentId": "Environment ID",
  "settings.environment.identifiers.projectId": "Project ID",
  "settings.environment.identifiers.copyEnvironmentId": "Copy environment ID",
  "settings.environment.identifiers.copyProjectId": "Copy project ID",
  "settings.environment.dangerZone.title": "Danger zone",
  "settings.environment.dangerZone.protected":
    "This environment is protected, so it can't be cleared or deleted.",
  "settings.environment.dangerZone.protectionSettings": "Protection settings",
  "settings.environment.dangerZone.clear.title": "Clear environment",
  "settings.environment.dangerZone.clear.description":
    "Remove all data from this environment while keeping the environment and its settings.",
  "settings.environment.dangerZone.clear.action": "Clear",
  "settings.environment.dangerZone.clear.confirm.title": (environmentName: string) =>
    `Clear ${environmentName}?`,
  "settings.environment.dangerZone.clear.confirm.description":
    "This can't be undone. Everything in this environment is removed and it goes back to its initial state. Only its configuration settings are kept.",
  "settings.environment.dangerZone.clear.confirm.action": "Clear environment",
  "settings.environment.dangerZone.delete.title": "Delete environment",
  "settings.environment.dangerZone.delete.description":
    "Permanently delete this environment and everything in it.",
  "settings.environment.dangerZone.delete.action": "Delete",
  "settings.environment.dangerZone.delete.confirm.title": (environmentName: string) =>
    `Delete ${environmentName}?`,
  "settings.environment.dangerZone.delete.confirm.description":
    "This can't be undone. The environment and all of its data are deleted permanently.",
  "settings.environment.dangerZone.delete.confirm.action": "Delete environment",
  "settings.environment.dangerZone.confirm.prompt": (environmentName: string) => (
    <>
      Type <code>{environmentName}</code> to confirm
    </>
  ),
  "settings.tabs.configuration": "Configuration",
  "settings.configuration.search": "Search settings",
  "settings.configuration.empty": "This environment has no settings.",
  "settings.configuration.empty.modified.title": "No modified settings",
  "settings.configuration.empty.modified.message": "Every setting uses its default value.",
  "settings.configuration.empty.modified.showAll": "Show all settings",
  "settings.configuration.shownSettings": "Shown settings",
  "settings.configuration.shownSettings.all": (count: number) => `All · ${count}`,
  "settings.configuration.shownSettings.modified": (count: number) => `Modified · ${count}`,
  "settings.configuration.categories": "Setting categories",
  "settings.configuration.categories.all": "All categories",
  "settings.configuration.setting.auto_deploy": "Auto deploy",
  "settings.configuration.setting.autostart_on_start": "Start agents with the server",
  "settings.configuration.setting.autostart_agent_deploy_interval": "Deploy interval",
  "settings.configuration.setting.autostart_agent_repair_interval": "Repair interval",
  "settings.configuration.setting.redeploy_failed_on_export": "Redeploy failed resources on export",
  "settings.configuration.setting.reset_deploy_progress_on_start": "Reset deploy progress on start",
  "settings.configuration.setting.server_compile": "Server compile",
  "settings.configuration.setting.auto_full_compile": "Scheduled full compile",
  "settings.configuration.setting.recompile_backoff": "Recompile backoff",
  "settings.configuration.setting.lsm_partial_compile": "Partial compiles",
  "settings.configuration.setting.enable_batched_partial_compiles": "Batched partial compiles",
  "settings.configuration.setting.enable_lsm_transfer_optimization": "Transfer optimization",
  "settings.configuration.setting.enable_lsm_expert_mode": "Expert mode",
  "settings.configuration.setting.available_versions_to_keep": "Versions to keep",
  "settings.configuration.setting.resource_action_logs_retention": "Resource action log retention",
  "settings.configuration.setting.notification_retention": "Notification retention",
  "settings.configuration.setting.environment_metrics_retention": "Metrics retention",
  "settings.configuration.setting.protected_environment": "Protected environment",
  "settings.configuration.label.modified": "Modified",
  "settings.configuration.label.agentRestart": "Restarts agents",
  "settings.configuration.on": "On",
  "settings.configuration.off": "Off",
  "settings.notSet": "Not set",
  "settings.configuration.default": "Default:",
  "settings.configuration.resetToDefault": "Reset to default",
  "settings.configuration.doc.showMore": "Show more",
  "settings.configuration.doc.showLess": "Show less",
  "settings.configuration.label.unsaved": "Unsaved",
  "settings.configuration.savedValue": "Saved value:",
  "settings.configuration.undo": "Undo",
  "settings.configuration.error.wholeNumber": "Enter a whole number of 0 or more.",
  "settings.configuration.error.number": "Enter a number of 0 or more.",
  "settings.configuration.error.missingDefaultKeys": (keys: string) => `Keep the keys ${keys}.`,
  "settings.configuration.error.dictValues":
    "Enter an object with only text, number or true/false values.",
  "settings.configuration.unsavedChanges": (count: number) =>
    count === 1 ? "1 unsaved change" : `${count} unsaved changes`,
  "settings.configuration.unsavedChanges.badge": "unsaved changes",
  "settings.configuration.unsavedChanges.invalid": "Fix invalid values to save",
  "settings.configuration.unsavedChanges.discard": "Discard",
  "settings.configuration.unsavedChanges.review": "Review & save",
  "settings.configuration.unsavedChanges.leave":
    "You have unsaved changes in the configuration. Discard them and leave?",
  "settings.configuration.review.title": "Review changes",
  "settings.configuration.review.description": (environmentName: string) =>
    `These settings will be updated for ${environmentName}.`,
  "settings.configuration.review.changedTo": "changed to",
  "settings.configuration.review.back": "Back",
  "settings.configuration.review.save": (count: number) =>
    count === 1 ? "Save 1 change" : `Save ${count} changes`,
  "settings.configuration.review.warning.agentRestart":
    "Saving restarts the agents of this environment.",
  "settings.configuration.saved": (count: number) =>
    count === 1 ? "1 setting saved" : `${count} settings saved`,
  "settings.configuration.saveFailure": (label: string, message: string) => `${label}: ${message}`,
  "settings.tabs.tokens": "Tokens",
  "settings.tabs.token.disabledInfo": "An authenticated user is required to create tokens",
  "settings.tabs.token.title": "Create a token",
  "settings.tabs.token.description":
    "Tokens authenticate scripts and remote compilers against this environment. Every token you create is registered below and can be revoked at any time.",
  "settings.tabs.token.create": "Create token",
  "settings.tabs.token.created.title": "Your new token",
  "settings.tabs.token.created.hint":
    "Copy it now: the registry below keeps its details, not the token itself.",
  "settings.tabs.token.expiry": "Expires after",
  "settings.tabs.token.expiry.oneHour": "1 hour",
  "settings.tabs.token.expiry.oneDay": "1 day",
  "settings.tabs.token.expiry.sevenDays": "7 days",
  "settings.tabs.token.expiry.thirtyDays": "30 days",
  "settings.tabs.token.expiry.oneYear": "1 year",
  "settings.tabs.token.expiry.never": "Never",
  "settings.tabs.token.expiry.custom": "Custom…",
  "settings.tabs.token.expiry.customLifetime": "Custom lifetime",
  "settings.tabs.token.clientTypes": "Client types",
  "settings.tabs.token.clientTypes.summary": (selectedLabels: string[]) =>
    `Client types · ${selectedLabels.length > 0 ? selectedLabels.join(", ") : "none selected"}`,
  "settings.tabs.token.clientTypes.description":
    "API is all most tokens need. Compiler is only for remote compilers.",
  "settings.tabs.token.clientTypes.required": "Pick at least one client type.",
  "settings.tabs.token.clientTypes.api": "API",
  "settings.tabs.token.clientTypes.compiler": "Compiler",
  "settings.tabs.token.registered.title": "Registered tokens",
  "settings.tabs.token.registered.description":
    "Revoking a token takes effect immediately for every client that uses it.",
  "settings.tabs.token.empty": "No revocable tokens have been created for this environment.",
  "settings.tabs.token.column.createdBy": "Created by",
  "settings.tabs.token.column.clientTypes": "Client types",
  "settings.tabs.token.column.issuedAt": "Issued",
  "settings.tabs.token.column.expiresAt": "Expires at",
  "settings.tabs.token.column.lastUsed": "Last used",
  "settings.tabs.token.column.revokedAt": "Revoked at",
  "settings.tabs.token.status.active": "Active",
  "settings.tabs.token.status.revoked": "Revoked",
  "settings.tabs.token.revoke": "Revoke",
  "settings.tabs.token.revoke.title": "Revoke token",
  "settings.tabs.token.revoke.confirm": (jti: string) =>
    `Are you sure you want to revoke token ${jti}? This action cannot be undone.`,
  "settings.update": "Setting Changed",
  "settings.update.failed": "Update failed",
  "settings.protected.message": (protected_by: string) =>
    `This setting is protected by ${protected_by}, and cannot be changed.`,
  "settings.protected.message.default": "This setting is protected, and cannot be changed.",
};

type EnvironmentMessages = typeof environmentMessages;

declare module "@inmanta/web-console-core/I18n/words" {
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  interface WordsRegistry extends EnvironmentMessages {}
}
