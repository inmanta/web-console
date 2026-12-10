/**
 * The English messages of the web-console core layer.
 */
export const coreMessages = {
  /**
   * General text
   */
  noData: "There is no data available to display.",
  yes: "Yes",
  no: "No",

  /**
   * Error related text
   */
  "error.title": "Error",
  "error.authentication": (message: string) => `Authentication error: ${message}`,
  "error.response.unreachable": (status: number) =>
    `The server can't be reached (status ${status}).`,
  "error.response.unexpected": (status: number) =>
    `The server sent an unexpected response (status ${status}).`,
  "error.response.empty": "The server sent an empty response.",
  "error.response.redirected": "Your session may have expired. Reload the page to sign in again.",
  "error.response.endpoint": (message: string, method: string, path: string) =>
    `${message} (${method} ${path})`,

  /**
   * Environment controls
   */
  "environment.halt.title": "Halt environment",
  "environment.halt.details":
    "Are you sure you want to initiate an emergency stop and halt all operations in the current environment?",
  "environment.resume.title": "Resume environment",
  "environment.resume.details":
    "Are you sure you want to resume all operations in the current environment?",

  /**
   * Inventory related text
   */
  "inventory.form.suggestions.unknownVariable": (variables: string, supported: string) =>
    `Unknown variable(s) in the suggested values parameter name: ${variables}. Supported variables: ${supported}.`,
  "inventory.form.suggestions.unsupportedPath": (paths: string) =>
    `Unsupported jsonpath in the suggested values projection: ${paths}. Only navigational paths (member access, array index, equality-filter selection) are supported.`,
  "inventory.form.suggestions.invalidFilterKey": (keys: string) =>
    `Invalid filter field(s) in the suggested values query: ${keys}. A filter key must be a plain GraphQL field name; nested fields are expressed as nested objects, not dotted paths.`,
  "inventory.form.suggestions.invalidQuery":
    "The graphql suggested values annotation is malformed. It requires a 'query' with a 'root' and a 'value' projection.",
  "inventory.form.suggestions.unsupportedFieldPath": (paths: string) =>
    `Unsupported jsonpath in a cascading field reference: ${paths}. Only navigational paths (member access, array index, equality-filter selection) are supported.`,
  "inventory.form.suggestions.missingDependency": (field: string, reference: string) =>
    `The suggested values for '${field}' reference '${reference}', which is not a field in scope.`,
  "inventory.form.suggestions.dependencyCycle": (cycle: string) =>
    `The suggested values form a dependency cycle: ${cycle}. Dependencies between fields must be acyclic.`,
  "inventory.form.tabs.invalidCatalog":
    "The web_tabs entity annotation is malformed. Every tab requires a unique string 'key' and a string 'label'.",
  "inventory.form.tabs.defaultRequired": (count: number) =>
    `The web_tabs entity annotation must mark exactly one tab as default, but ${count} tabs are marked.`,
  "inventory.form.tabs.unknownKey": (fieldName: string, tabKey: string) =>
    `Field "${fieldName}" is assigned to tab "${tabKey}", which is not defined in the web_tabs entity annotation.`,

  /**
   * Login
   */
  "login.title": "Log in to your account",
  "login.fallback.description":
    "The identity provider could not sign you in. You can retry, or use a local account.",
  "login.fallback.idp": "Sign in with your identity provider",
  "login.fallback.local": "Sign in with a local account",
};

type CoreMessages = typeof coreMessages;

declare module "@inmanta/web-console-core/I18n/words" {
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  interface WordsRegistry extends CoreMessages {}
}
