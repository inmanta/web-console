import { serializeDateRangeForApi } from "./DateRange";
import { Operator } from "./rangeOperator";

describe("serializeDateRangeForApi", () => {
  it.each`
    operator         | filterParam
    ${Operator.From} | ${"ge:2021-04-28+10:30:00"}
    ${Operator.To}   | ${"le:2021-04-28+10:30:00"}
  `("formats a $operator date in UTC", ({ operator, filterParam }) => {
    expect(
      serializeDateRangeForApi({ operator, date: new Date("2021-04-28T12:30:00+02:00") })
    ).toEqual(filterParam);
  });
});
