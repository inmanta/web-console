import { Notification } from "@inmanta/web-console-core/Domain/Notification";

export const unreadNotification: Notification = {
  environment: "env",
  id: "abcdefgh01",
  created: "2021-01-11T12:56:56.205131",
  title: "Something happened",
  message: "An exporting compile has failed",
  severity: "info",
  uri: "/api/v2/compilereport/f2c68117-24bd-43cf-a9dc-ce42b934a614",
  read: false,
  cleared: false,
};

export const errorNotification: Notification = {
  ...unreadNotification,
  id: "abcdefgh02",
  severity: "error",
};

export const readNotification: Notification = {
  ...unreadNotification,
  id: "abcdefgh03",
  severity: "info",
  read: true,
};
export const notificationWithoutUri: Notification = {
  ...unreadNotification,
  id: "abcdefgh04",
  uri: null,
};

export const notifications: Notification[] = [
  unreadNotification,
  readNotification,
  errorNotification,
  notificationWithoutUri,
];
