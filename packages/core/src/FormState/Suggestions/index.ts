export { SUGGESTION_NAMESPACES, substituteVariables } from "./suggestionVariables";
export type {
  SuggestionVariables,
  FieldReference,
  ParsedReference,
  SubstitutionValues,
} from "./suggestionVariables";
export {
  collectSuggestionReferences,
  getFieldDependencyNames,
  getFieldReferences,
  getUnsupportedFieldPaths,
  resolveFieldReference,
} from "./fieldReferences";
export type { FieldScopes } from "./fieldReferences";
export { isStringOrNumber, normalizeSuggestions } from "./helpers";
