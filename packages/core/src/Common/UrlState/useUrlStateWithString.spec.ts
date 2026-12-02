import { renderHook } from "@testing-library/react";
import { useHandleUrlStateWithString } from "./useUrlStateWithString";

test.each`
  search                               | searchText      | expectedValue   | valueText
  ${""}                                | ${"empty"}      | ${"Info"}       | ${"default"}
  ${"?state.Inventory.tab=Attributes"} | ${"Attributes"} | ${"Attributes"} | ${"Attributes"}
`(
  "GIVEN handleUrlState with String WHEN search is $searchText THEN returns $valueText",
  async ({ search, expectedValue }) => {
    const { result } = renderHook(() =>
      useHandleUrlStateWithString(
        { default: "Info", key: "tab", route: "Inventory" },
        { pathname: "", search, hash: "" },
        () => undefined
      )
    );

    expect(result.current[0]).toEqual(expectedValue);
  }
);

test("GIVEN handleUrlState with String WHEN the location changes THEN the setter stays the same and writes to the latest location", () => {
  const firstReplace = vi.fn();
  const latestReplace = vi.fn();
  const latestLocation = {
    pathname: "/latest",
    search: "?state.Inventory.tab=Attributes",
    hash: "",
  };

  const { result, rerender } = renderHook(
    ({ location, replace }) =>
      useHandleUrlStateWithString<string>(
        { default: "Info", key: "tab", route: "Inventory" },
        location,
        replace
      ),
    {
      initialProps: {
        location: { pathname: "/first", search: "", hash: "" },
        replace: firstReplace,
      },
    }
  );
  const firstSetter = result.current[1];

  rerender({ location: latestLocation, replace: latestReplace });

  expect(result.current[1]).toBe(firstSetter);

  result.current[1]("Resources");

  expect(firstReplace).not.toHaveBeenCalled();
  expect(latestReplace).toHaveBeenCalledWith("/latest?state.Inventory.tab=Resources");
});

test("GIVEN handleUrlState with String WHEN the setter gets the current value THEN the URL is not replaced", () => {
  const replace = vi.fn();

  const { result } = renderHook(() =>
    useHandleUrlStateWithString<string>(
      { default: "Info", key: "tab", route: "Inventory" },
      { pathname: "", search: "?state.Inventory.tab=Attributes", hash: "" },
      replace
    )
  );

  result.current[1]("Attributes");

  expect(replace).not.toHaveBeenCalled();
});
