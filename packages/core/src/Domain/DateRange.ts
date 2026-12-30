import { isNotUndefined } from "@inmanta/web-console-core/Language";
import dayjs from "@inmanta/web-console-core/dayjs";
import { isValidOperator, Operator, serializeOperator } from "./rangeOperator";

export interface DateRange {
  date: Date;
  operator: Operator;
}

export type Type = DateRange;

const serialize = (range: DateRange): string => `${range.operator}__${range.date.toISOString()}`;

export const serializeList = (ranges: DateRange[]): string[] => ranges.map(serialize);

/**
 * Formats a date range as a timestamp filter value of the API, in UTC, e.g. `ge:2021-04-28+10:30:00`.
 */
export const toFilterParam = ({ operator, date }: DateRange): string =>
  `${serializeOperator(operator)}:${dayjs(date).utc().format("YYYY-MM-DD+HH:mm:ss")}`;

const parse = (candidate: unknown): DateRange | undefined => {
  if (typeof candidate !== "string") {
    return undefined;
  }

  const [operator, dateString] = candidate.split("__");

  if (!isValidOperator(operator) || !isValidDate(dateString)) {
    return undefined;
  }

  return {
    operator,
    date: new Date(dateString),
  };
};

export const parseList = (candidate: unknown): DateRange[] | undefined => {
  if (!Array.isArray(candidate)) {
    return undefined;
  }

  return candidate.map(parse).filter(isNotUndefined);
};

const isValidDate = (value: unknown): value is string =>
  typeof value === "string" && !isNaN(Date.parse(value));
