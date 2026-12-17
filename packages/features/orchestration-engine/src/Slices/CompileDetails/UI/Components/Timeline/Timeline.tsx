import React from "react";
import dayjs from "@inmanta/web-console-core/dayjs";
import { CustomDatePresenter, useTickerWithInterval } from "@inmanta/web-console-ui/Utils";
import { TimelineView } from "./TimelineView";

interface Props {
  requested: string;
  started?: string | null;
  completed?: string | null;
  success?: boolean | null;
}

const datePresenter = new CustomDatePresenter();

/**
 * The timeline of a compile: when it was requested, started and completed, and how long each step
 * took. It ticks every second until the compile completes, so the durations keep running.
 *
 * @props {Props} props - The props of the component.
 *  @prop {string} requested - When the compile was requested.
 *  @prop {string | null} [started] - When it started.
 *  @prop {string | null} [completed] - When it completed.
 *  @prop {boolean | null} [success] - Whether it succeeded.
 * @returns {React.FC<Props>} The compile timeline.
 */
export const Timeline: React.FC<Props> = ({ requested, started, completed, success }) => {
  useTickerWithInterval(!(started && completed) ? "OneSecond" : "Never");
  const now = new Date(Date.now()).toISOString();

  return (
    <TimelineView
      requested={{
        day: datePresenter.getDate(requested),
        time: datePresenter.getTime(requested),
      }}
      requestedDiff={getDiff(started ? started : now, requested)}
      started={
        !started
          ? undefined
          : {
              day: datePresenter.getDate(started),
              time: datePresenter.getTime(started),
            }
      }
      startedDiff={!started ? undefined : getDiff(completed ? completed : now, started)}
      completed={
        !completed
          ? undefined
          : {
              day: datePresenter.getDate(completed),
              time: datePresenter.getTime(completed),
            }
      }
      success={success}
    />
  );
};

const getDiff = (timestampA: string, timestampB: string): string => {
  const seconds = dayjs.duration(dayjs.utc(timestampA).diff(dayjs.utc(timestampB))).asSeconds();
  const rounded = Math.round(seconds);

  return rounded === 1 ? "1 second" : `${rounded} seconds`;
};
