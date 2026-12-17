import { AttributesPresenter } from "./AttributesPresenter";

test("AttributesPresenter", () => {
  const attributes = {
    a: "value",
    b: ["value", "value"],
    c: false,
    d: 123,
    e: null,
  };
  const string = JSON.stringify("value");
  const attributesPresenter = new AttributesPresenter();

  const printed = attributesPresenter.getPairsSafe(attributes);

  expect(printed).toEqual([
    ["a", string],
    ["b", `${string}, ${string}`],
    ["c", "false"],
    ["d", "123"],
    ["e", "null"],
  ]);
});
