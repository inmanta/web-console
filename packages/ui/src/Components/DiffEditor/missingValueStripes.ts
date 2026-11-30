import { t_global_border_color_default } from "@patternfly/react-tokens";
import { css } from "styled-components";

/**
 * The diagonal stripes that fill a diff side without a value: the lines one side lacks in the
 * DiffEditor, and anything else that shows a missing value next to it, like a missing value in
 * the attribute table of a resource diff. They use PatternFly's default border color, so they
 * follow the app theme.
 *
 * @note The pattern copies Monaco's own `.diagonal-fill` (angle, stops and size), so check it when
 * Monaco is upgraded.
 */
export const MISSING_VALUE_STRIPES = css`
  background-image: linear-gradient(
    -45deg,
    ${t_global_border_color_default.var} 12.5%,
    transparent 12.5%,
    transparent 50%,
    ${t_global_border_color_default.var} 50%,
    ${t_global_border_color_default.var} 62.5%,
    transparent 62.5%,
    transparent 100%
  );
  background-size: 8px 8px;
`;
