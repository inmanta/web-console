import { FlatEnvironment } from "@inmanta/web-console-core";

/**
 * The values of the Edit form of the Overview card, saved together. An empty description or
 * icon means none.
 */
export type OverviewDraft = Required<
  Pick<FlatEnvironment, "name" | "description" | "icon" | "projectName">
>;

/**
 * The values of the Edit form of the Model repository card, saved together.
 */
export type RepositoryDraft = Pick<FlatEnvironment, "repo_url" | "repo_branch">;

/**
 * An action of the Danger zone card. It picks the mutation the confirmation form runs and the
 * word keys of the card row, the button and the confirmation dialog.
 */
export type DangerZoneAction = "clear" | "delete";

/**
 * Where a model repository is hosted, read from its URL.
 */
export interface RepositoryLocation {
  /** The server of the repository, with its port when the URL has one. */
  host: string;

  /** The path of the repository on its host, without a leading slash or `.git` suffix. */
  path: string;
}
