import React, { useContext } from "react";
import { DataList, Icon } from "@patternfly/react-core";
import {
  ClusterIcon,
  DesktopIcon,
  IntegrationIcon,
  ModuleIcon,
  TagIcon,
} from "@patternfly/react-icons";
import { ServerStatus } from "@inmanta/web-console-core";
import { DependencyContext } from "@inmanta/web-console-core/Dependency";
import { StatusItem } from "./StatusItem";

interface Props {
  status: ServerStatus;
  apiUrl: string;
  className?: string;
}

/**
 * Renders a list of status items, including product status, API status, web console status, extensions, and slices.
 *
 * @props {Props} props - The properties for the status list component.
 * @prop {ServerStatus} status - The server status object
 * @prop {string} apiUrl - The API URL to display in the status list.
 * @prop {string} [className] - Optional additional class name for the list.
 * @returns {React.FC<Props>} The rendered status list component.
 */
export const StatusList: React.FC<Props> = ({ status, apiUrl, className, ...props }) => {
  const { orchestratorProvider } = useContext(DependencyContext);

  return (
    <DataList {...props} className={className} aria-label="StatusList" isCompact>
      <StatusItem
        name={status.product}
        details={toDetails(
          omitKeys(status, ["product", "extensions", "slices", "features"] as const)
        )}
        icon={
          <Icon size="lg">
            <TagIcon
              style={{
                color: "var(--pf-t--global--icon--color--brand--default)",
              }}
            />
          </Icon>
        }
      />
      <StatusItem
        name="API"
        details={[["url", apiUrl]]}
        icon={
          <Icon size="lg" status="custom">
            <ClusterIcon />
          </Icon>
        }
      />
      <StatusItem
        name="Web Console"
        details={[["commit hash", orchestratorProvider.getCommitHash()]]}
        icon={
          <Icon size="lg" status="info">
            <DesktopIcon />
          </Icon>
        }
      />
      {status.extensions.map((extension) => (
        <StatusItem
          key={`extension-${extension.name}`}
          name={extension.name}
          details={toDetails(omitKeys(extension, ["name"] as const))}
          icon={
            <Icon size="lg">
              <IntegrationIcon
                style={{
                  color: "var(--pf-t--global--icon--color--severity--none--default)",
                }}
              />
            </Icon>
          }
          category="extension"
        />
      ))}
      {status.slices.map((slice) => (
        <StatusItem
          key={`slice-${slice.name}`}
          name={slice.name}
          details={toDetails(slice.status)}
          icon={
            <Icon size="lg" status="success">
              <ModuleIcon />
            </Icon>
          }
          category="component"
        />
      ))}
    </DataList>
  );
};

type DetailKey = string;

type DetailValue = Record<string, string> | string;
export type DetailTuple = [DetailKey, DetailValue];

/**
 * Converts a record to key-value pairs: a nested record becomes a record of strings, any other
 * value a string. The server status nests records at most one level deep.
 */
const toDetails = (obj: Record<string, unknown>): DetailTuple[] =>
  Object.entries(obj).map(([key, value]) => {
    return [key, isRecord(value) ? stringifyRecordAttributes(value) : `${value}`];
  });

const stringifyRecordAttributes = (obj: Record<string, unknown>): Record<string, string> => {
  return Object.fromEntries(Object.entries(obj).map(([key, value]) => [key, String(value)]));
};

const isRecord = (value: unknown): value is Record<string, unknown> => {
  return typeof value === "object" && value !== null && !Array.isArray(value);
};

const omitKeys = <T extends object, const K extends keyof T>(
  obj: T,
  keys: readonly K[]
): Omit<T, K> => {
  const result = { ...obj } as T;

  keys.forEach((key) => {
    delete (result as Record<string, unknown>)[key as string];
  });

  return result as Omit<T, K>;
};
