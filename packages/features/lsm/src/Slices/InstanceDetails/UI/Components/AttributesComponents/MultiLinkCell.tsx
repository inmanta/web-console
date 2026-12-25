import React from "react";
import { Button, Flex, FlexItem } from "@patternfly/react-core";
import { InstanceCellButton } from "./InstanceCellButton";

function splitValue(value: unknown): string[] {
  if (typeof value !== "string") {
    return [String(value)];
  }

  return value.split(",").map((val) => val.trim());
}

function isValueOfMultipleIds(value: unknown): boolean {
  return typeof value === "string" && splitValue(value).length > 0;
}

interface LinkCellProps {
  value: string;
  serviceName?: string;
  onClick: (cellValue: string, serviceName?: string | undefined) => void;
}

/**
 * This component is used to display a link to a service instance.
 * If the value is a comma-separated list of IDs, it will display a list of links.
 * Otherwise, it will display a single link.
 * @prop value - The value to display.
 * @prop serviceName - The name of the service.
 * @prop onClick - The function to call when the link is clicked.
 * @returns A React component that displays a link to a service instance.
 */
export const MultiLinkCell: React.FC<LinkCellProps> = ({ value, serviceName, onClick }) => {
  if (value && isValueOfMultipleIds(value)) {
    const ids = splitValue(value);

    return (
      <Flex
        direction={{ default: "column" }}
        spaceItems={{ default: "spaceItemsNone" }}
        display={{ default: "inlineFlex" }}
      >
        {ids.map((id) => (
          <FlexItem key={id}>
            <LinkCell value={id} serviceName={serviceName} onClick={onClick} />
          </FlexItem>
        ))}
      </Flex>
    );
  }

  return <LinkCell value={value} serviceName={serviceName} onClick={onClick} />;
};

/**
 * This component is used to display a link to a service instance.
 * If the value is a comma-separated list of IDs, it will display a list of links.
 * Otherwise, it will display a single link.
 * @prop value - The value to display. (this is usually a string, but can also be an empty string or null)
 * @prop serviceName - The name of the service.
 * @prop onClick - The function to call when the link is clicked.
 * @returns A React component that displays a link to a service instance.
 */
const LinkCell: React.FC<LinkCellProps> = ({ value, serviceName, onClick }) =>
  serviceName && value && value.length > 0 ? (
    <InstanceCellButton instanceId={value} serviceName={serviceName} onClick={onClick} />
  ) : (
    <Button
      variant="link"
      isInline
      onClick={serviceName ? () => onClick(value, serviceName) : () => onClick(value)}
    >
      {value}
    </Button>
  );
