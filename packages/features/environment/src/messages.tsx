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
  "environment.protected.tooltip":
    "This action is not allowed because the environment is protected",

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
  "settings.tabs.environment.repoSettings": "Repository Settings",
  "settings.tabs.environment.projectName": "Project Name",
  "settings.tabs.environment.icon": "Icon",
  "settings.tabs.environment.copy": "Copy id",
  "settings.tabs.environment.delete": "Delete environment",
  "settings.tabs.environment.clear": "Clear environment",
  "settings.tabs.environment.confirm.title": "Are you absolutely sure?",
  "settings.tabs.environment.delete.confirmation": (environment: string) => (
    <>
      This action cannot be undone. This will permanently delete the <b>{environment}</b>{" "}
      environment.
    </>
  ),
  "settings.tabs.environment.clear.confirmation": (environment: string) => (
    <>
      This action cannot be undone. This will permanently remove everything from the{" "}
      <b>{environment}</b> environment and reset it to its initial state.
      <br />
      Only the <b>configuration options</b> will be preserved in their current state.
    </>
  ),
  "settings.tabs.environment.promptInput": (environment: string) => (
    <>
      Please type <b>{environment}</b> to confirm
    </>
  ),
  "settings.tabs.environment.delete.warning.action":
    "I understand the consequences, delete this environment",
  "settings.tabs.environment.clear.warning.action":
    "I understand the consequences, clear this environment",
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
  "settings.configuration.category.deploy.title": "Deploy",
  "settings.configuration.category.deploy.description": "How new model versions are released.",
  "settings.configuration.category.agent.title": "Agents",
  "settings.configuration.category.agent.description":
    "When agents start and how often they deploy and repair.",
  "settings.configuration.category.scheduler.title": "Scheduler",
  "settings.configuration.category.scheduler.description":
    "What the orchestrator deploys after an export or a restart.",
  "settings.configuration.category.compiler.title": "Compiler",
  "settings.configuration.category.compiler.description":
    "Server-side compiles and their schedule.",
  "settings.configuration.category.lsm.title": "Lifecycle Service Manager",
  "settings.configuration.category.lsm.description":
    "How LSM compiles updates to service instances.",
  "settings.configuration.category.storage.title": "Storage & retention",
  "settings.configuration.category.storage.description":
    "How long versions, logs, notifications and metrics are kept.",
  "settings.configuration.category.environment.title": "Protection",
  "settings.configuration.category.environment.description":
    "Guards this environment against being cleared or deleted.",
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
  "settings.configuration.unit.seconds": "seconds",
  "settings.configuration.unit.hours": "hours",
  "settings.configuration.unit.days": "days",
  "settings.configuration.unit.versions": "versions",
  "settings.configuration.valueWithUnit": (value: string, unit: string) => `${value} ${unit}`,
  "settings.configuration.label.modified": "Modified",
  "settings.configuration.label.agentRestart": "Restarts agents",
  "settings.configuration.label.caution": "Use with caution",
  "settings.configuration.on": "On",
  "settings.configuration.off": "Off",
  "settings.configuration.notSet": "Not set",
  "settings.configuration.default": "Default:",
  "settings.configuration.resetToDefault": "Reset to default",
  "settings.configuration.doc.showMore": "Show more",
  "settings.configuration.doc.showLess": "Show less",
  "settings.configuration.label.unsaved": "Unsaved",
  "settings.configuration.savedValue": "Saved value:",
  "settings.configuration.undo": "Undo",
  "settings.configuration.duration.days": (count: number) =>
    count === 1 ? "1 day" : `${count} days`,
  "settings.configuration.duration.hours": (count: number) =>
    count === 1 ? "1 hour" : `${count} hours`,
  "settings.configuration.duration.minutes": (count: number) =>
    count === 1 ? "1 minute" : `${count} minutes`,
  "settings.configuration.duration.seconds": (count: number) =>
    count === 1 ? "1 second" : `${count} seconds`,
  "settings.configuration.error.wholeNumber": "Enter a whole number of 0 or more.",
  "settings.configuration.error.number": "Enter a number of 0 or more.",
  "settings.configuration.error.cronOrEmpty":
    "Enter a cron expression with 5 to 7 fields, or leave empty.",
  "settings.configuration.error.secondsOrCron": "Enter a number of seconds or a cron expression.",
  "settings.configuration.error.missingDefaultKeys": (keys: string) => `Keep the keys ${keys}.`,
  "settings.configuration.error.dictValues":
    "Enter an object with only text, number or true/false values.",
  "settings.configuration.error.deployIntervalNotSmaller": (repairSeconds: number) =>
    `Must be smaller than the repair interval (${repairSeconds} s).`,
  "settings.configuration.error.repairIntervalNotLarger": (deploySeconds: number) =>
    `Must be larger than the deploy interval (${deploySeconds} s).`,
  "settings.configuration.hint.deployInterval.disabled": "Scheduled deploy runs are disabled.",
  "settings.configuration.hint.deployInterval.schedule":
    "Global deploy run on this schedule (UTC).",
  "settings.configuration.hint.deployInterval.seconds": (duration: string) =>
    `Retries a failed resource after ${duration}.`,
  "settings.configuration.hint.repairInterval.disabled": "Scheduled repair runs are disabled.",
  "settings.configuration.hint.repairInterval.schedule":
    "Global repair run on this schedule (UTC).",
  "settings.configuration.hint.repairInterval.seconds": (duration: string) =>
    `Repairs each resource ${duration} after its last deploy.`,
  "settings.configuration.hint.fullCompile.none": "No scheduled full compile.",
  "settings.configuration.hint.fullCompile.schedule": "Full compile on this schedule (UTC).",
  "settings.configuration.hint.metricsRetention.disabled": "Automatic cleanup is disabled.",
  "settings.configuration.hint.metricsRetention.duration": (duration: string) =>
    `Metrics are kept for ${duration}.`,
  "settings.configuration.hint.versionsToKeep": "Not counting the latest released version.",
  "settings.configuration.warning.fullCompileWithoutServerCompile":
    "No effect while Server compile is off.",
  "settings.configuration.warning.expertMode":
    "Expert mode endpoints bypass many of the server's safety checks.",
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
  "settings.configuration.review.warning.protectionOff":
    "Without protection, anyone with access can clear or delete this environment.",
  "settings.configuration.review.warning.expertModeOn":
    "Expert mode bypasses many of the server's safety checks.",
  "settings.configuration.review.warning.serverCompileOff":
    "With server compile off, the orchestrator stops compiling this environment's model.",
  "settings.configuration.saved": (count: number) =>
    count === 1 ? "1 setting saved" : `${count} settings saved`,
  "settings.configuration.saveFailure": (label: string, message: string) => `${label}: ${message}`,
  "settings.tabs.tokens": "Tokens",
  "settings.tabs.token.disabledInfo": "An authenticated user is required to create tokens",
  "settings.tabs.token.title": "Configure New Token",
  "settings.tabs.token.description":
    "Generate an authentication token for this environment. By default, generated tokens will provide API access.",
  "settings.tabs.token.description.details":
    "Most tokens only need API access. The agent and compiler types are only required for connecting an externally hosted agent or a remote compiler to this environment.",
  "settings.tabs.token.generate": "Generate",
  "settings.tabs.token.expiry": "Expires after",
  "settings.tabs.token.expiry.never": "Never",
  "settings.tabs.token.expiry.custom": "Custom",
  "settings.tabs.token.advanced": "Advanced options",
  "settings.tabs.token.clientTypes": "Client types",
  "settings.tabs.token.clientTypes.api": "API",
  "settings.tabs.token.clientTypes.agent": "Agent",
  "settings.tabs.token.clientTypes.compiler": "Compiler",
  "settings.tabs.token.registered.title": "Registered tokens",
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
  "settings.tabs.environment.projectNotFound": (projectName: string) =>
    `No matching project found for name '${projectName}'`,
  "settings.protected.message": (protected_by: string) =>
    `This setting is protected by ${protected_by}, and cannot be changed.`,
  "settings.protected.message.default": "This setting is protected, and cannot be changed.",
};

type EnvironmentMessages = typeof environmentMessages;

declare module "@inmanta/web-console-core/I18n/words" {
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  interface WordsRegistry extends EnvironmentMessages {}
}
