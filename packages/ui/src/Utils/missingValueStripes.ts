import { t_global_border_color_default } from "@patternfly/react-tokens";
import { css } from "styled-components";

/**
 * The color of the stripes of a missing value: PatternFly's default border color, so they follow
 * the app theme. The DiffEditor gives it to Monaco's own stripes on the lines one side lacks.
 */
export const MISSING_VALUE_STRIPES_COLOR = t_global_border_color_default;

/**
 * The diagonal stripes that fill a diff side without a value, the same as the DiffEditor shows on
 * the lines one side lacks.
 *
 * @note The pattern copies Monaco's own `.diagonal-fill` (angle, stops and size), so check it when
 * Monaco is upgraded.
 */
export const MISSING_VALUE_STRIPES = css`
  background-image: linear-gradient(
    -45deg,
    ${MISSING_VALUE_STRIPES_COLOR.var} 12.5%,
    transparent 12.5%,
    transparent 50%,
    ${MISSING_VALUE_STRIPES_COLOR.var} 50%,
    ${MISSING_VALUE_STRIPES_COLOR.var} 62.5%,
    transparent 62.5%,
    transparent 100%
  );
  background-size: 8px 8px;
`;
