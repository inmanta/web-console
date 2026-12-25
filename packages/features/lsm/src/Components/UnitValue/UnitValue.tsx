import React from "react";
import { Tooltip } from "@patternfly/react-core";
import { formatReadOnly } from "@inmanta/web-console-core/Domain/Unit";
import type { UnitConfig } from "@inmanta/web-console-core/Domain/Unit";
import type { ParsedNumber } from "@inmanta/web-console-core/Language";

interface Props {
  value: ParsedNumber;
  config: UnitConfig;
}

/**
 * The value of a unit attribute in a readable unit, e.g. "2 GiB", with the value and unit of the
 * API in a tooltip.
 *
 * @props {Props} props - The component props
 *  @prop {ParsedNumber} value - The value as the API sends it
 *  @prop {UnitConfig} config - The resolved unit annotations of the attribute
 *
 * @returns {React.FC<Props>} The value with its unit
 */
export const UnitValue: React.FC<Props> = ({ value, config }) => {
  const formatted = formatReadOnly(value, config);

  return (
    <Tooltip content={`${formatted.apiValue.toFixed()} ${formatted.apiUnit}`}>
      <span>{`${formatted.value.toFixed()} ${formatted.unit}`}</span>
    </Tooltip>
  );
};
