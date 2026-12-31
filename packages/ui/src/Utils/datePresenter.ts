import dayjs from "@inmanta/web-console-core/dayjs";
import { DatePresenter } from "@inmanta/web-console-ui/Presenters";

let timezone: string | undefined;

// Guessed on first use instead of on import, so a mocked dayjs.tz.guess applies.
const getTimezone = (): string => (timezone ??= dayjs.tz.guess());

const format = (timestamp: string, template: string): string =>
  dayjs.utc(timestamp).tz(getTimezone()).format(template);

const getDate = (timestamp: string): string => format(timestamp, "YYYY/MM/DD");

const getTime = (timestamp: string): string => format(timestamp, "HH:mm:ss.SSS");

const getFull = (timestamp: string): string => format(timestamp, "YYYY/MM/DD HH:mm:ss");

/**
 * Shows the orchestrator's UTC timestamps in the browser's timezone. The whole app shares it.
 */
export const datePresenter: DatePresenter = {
  format,
  getDate,
  getTime,
  getFull,
  get: (timestamp) => ({
    full: getFull(timestamp),
    relative: dayjs.utc(timestamp).tz(getTimezone()).fromNow(),
    dateTimeMilliseconds: `${getDate(timestamp)} ${getTime(timestamp)}`,
  }),
  diff: (timestamp1, timestamp2) =>
    `${dayjs.duration(dayjs(timestamp1).diff(dayjs(timestamp2))).asSeconds()} s`,
  parseFull: (timestamp) => dayjs.tz(timestamp, "YYYY/MM/DD HH:mm:ss", getTimezone()).toDate(),
  toUnixMs: (timestamp) => dayjs.utc(timestamp).valueOf(),
};
