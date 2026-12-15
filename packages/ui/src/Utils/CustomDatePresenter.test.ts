import { CustomDatePresenter } from "./CustomDatePresenter";

describe("CustomDatePresenter", () => {
  const presenter = new CustomDatePresenter();
  const timestamp = "2022-09-02T11:56:06.856231+00:00";

  it("getTime shows hours, minutes, seconds and milliseconds", () => {
    expect(presenter.getTime(timestamp)).toMatch(/^\d{2}:56:06\.856$/);
  });

  it("dateTimeMilliseconds includes the seconds", () => {
    expect(presenter.get(timestamp).dateTimeMilliseconds).toMatch(
      /^2022\/09\/02 \d{2}:56:06\.856$/
    );
  });
});
