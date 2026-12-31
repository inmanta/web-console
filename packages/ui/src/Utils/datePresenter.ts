import dayjs from "@inmanta/web-console-core/dayjs";
import { DatePresenter } from "@inmanta/web-console-ui/Presenters";

const timezone = dayjs.tz.guess();

const format = (timestamp: string, template: string): string =>
  dayjs.utc(timestamp).tz(timezone).format(template);

const getDate = (timestamp: string): string => format(timestamp, "YYYY/MM/DD");

const getTime = (timestamp: string): string => format(timestamp, "HH:mm:ss.SSS");

const getFull = (timestamp: string): string => format(timestamp, "YYYY/MM/DD HH:mm:ss");

/**
 * Formats the orchestrator's UTC timestamps in the browser's timezone, and parses `getFull`
 * strings back to a `Date` (`parseFull`). The app shares this one instance.
 */
export const datePresenter: DatePresenter = {
  format,
  getDate,
  getTime,
  getFull,
  get: (timestamp) => ({
    full: getFull(timestamp),
    relative: dayjs.utc(timestamp).tz(timezone).fromNow(),
    dateTimeMilliseconds: `${getDate(timestamp)} ${getTime(timestamp)}`,
  }),
  diff: (timestamp1, timestamp2) =>
    `${dayjs.duration(dayjs(timestamp1).diff(dayjs(timestamp2))).asSeconds()} s`,
  parseFull: (timestamp) => dayjs.tz(timestamp, "YYYY/MM/DD HH:mm:ss", timezone).toDate(),
  toUnixMs: (timestamp) => dayjs.utc(timestamp).valueOf(),
};
