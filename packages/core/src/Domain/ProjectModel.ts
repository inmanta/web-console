import { EnvironmentModel } from "./EnvironmentModel";

export interface ProjectModel {
  id: string;
  name: string;
  environments: EnvironmentModel[];
}
