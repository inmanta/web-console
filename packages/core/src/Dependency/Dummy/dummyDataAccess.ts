import {
  FileFetcher,
  FormFieldData,
  ModelVersionSource,
  ResourceActionRunner,
} from "@inmanta/web-console-core";

const notProvided = (name: string) => (): never => {
  throw new Error(`${name} isn't provided: pass it to the DependencyProvider.`);
};

export const DummyFileFetcher: FileFetcher = {
  useFile: notProvided("fileFetcher"),
};

export const DummyFormFieldData: FormFieldData = {
  useServiceModel: notProvided("formFieldData"),
  useInstances: notProvided("formFieldData"),
  useSuggestedValues: notProvided("formFieldData"),
};

export const DummyModelVersionSource: ModelVersionSource = {
  useModelVersions: notProvided("modelVersionSource"),
  useModelVersion: notProvided("modelVersionSource"),
};

export const DummyResourceActionRunner: ResourceActionRunner = {
  useDeploy: notProvided("resourceActionRunner"),
  useDryRun: notProvided("resourceActionRunner"),
  useInstanceVersions: notProvided("resourceActionRunner"),
  useInstanceVersion: notProvided("resourceActionRunner"),
  useModelVersionForInstanceVersion: notProvided("resourceActionRunner"),
};
