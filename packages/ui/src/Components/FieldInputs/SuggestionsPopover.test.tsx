import React, { RefObject } from "react";
import { Button } from "@patternfly/react-core";
import { fireEvent, render, screen } from "@testing-library/react";
import { SuggestionValue, words } from "@inmanta/web-console-core";
import { MAX_VISIBLE_SUGGESTIONS, SuggestionsPopover } from "./SuggestionsPopover";

describe("SuggestionsPopover", () => {
  const suggestions: SuggestionValue[] = [
    { label: "apple", value: "apple" },
    { label: "banana", value: "banana" },
    { label: "cherry", value: "cherry" },
  ];
  const handleSuggestionClick = vi.fn();
  const filter = "a";
  const close = vi.fn();
  const isOpen = true;
  const ref: RefObject<HTMLInputElement | null> = React.createRef();

  it("shows the label, filters on the label, and submits the value when label differs from value", () => {
    const labeled: SuggestionValue[] = [
      { label: "Production network", value: "9f3c1b2a-prod" },
      { label: "Staging network", value: "00000000-stag" },
    ];

    render(
      <>
        <input ref={ref} />
        <SuggestionsPopover
          suggestions={labeled}
          handleSuggestionClick={handleSuggestionClick}
          filter="production"
          close={close}
          isOpen={isOpen}
          ref={ref}
        />
      </>
    );

    expect(screen.getByText(labeled[0].label)).toBeInTheDocument();
    expect(screen.queryByText(labeled[0].value)).not.toBeInTheDocument();
    // Filtering matches the label, so the non-matching suggestion is hidden.
    expect(screen.queryByText(labeled[1].label)).not.toBeInTheDocument();

    fireEvent.click(screen.getByText(labeled[0].label));

    expect(handleSuggestionClick).toHaveBeenCalledWith(labeled[0].value);
  });

  it("returns focus to the input when a suggestion is selected", () => {
    render(
      <>
        <input ref={ref} />
        <SuggestionsPopover
          suggestions={suggestions}
          handleSuggestionClick={handleSuggestionClick}
          filter={filter}
          close={close}
          isOpen={isOpen}
          ref={ref}
        />
      </>
    );

    const input = screen.getByRole("textbox");

    fireEvent.click(screen.getByText(suggestions[0].label));

    expect(input).toHaveFocus();
    expect(close).toHaveBeenCalled();
  });

  it("calls close when the popover is closed", () => {
    render(
      <>
        <SuggestionsPopover
          suggestions={suggestions}
          handleSuggestionClick={handleSuggestionClick}
          filter={filter}
          close={close}
          isOpen={isOpen}
          ref={ref}
        />
        <input ref={ref} />
        <Button id="button">Some button</Button>
      </>
    );

    fireEvent.click(screen.getByText("Some button"));

    expect(close).toHaveBeenCalled();
  });

  it("handles menu key events", () => {
    render(
      <>
        <input ref={ref} />
        <SuggestionsPopover
          suggestions={suggestions}
          handleSuggestionClick={handleSuggestionClick}
          filter={filter}
          close={close}
          isOpen={isOpen}
          ref={ref}
        />
      </>
    );

    const input = screen.getByRole("textbox");

    fireEvent.keyDown(input, { key: "ArrowDown" });

    expect(screen.getByRole("menuitem", { name: suggestions[0].label })).toHaveFocus();

    fireEvent.keyDown(input, { key: "Escape" });

    expect(close).toHaveBeenCalled();

    fireEvent.click(input);

    expect(screen.getByText(suggestions[0].label)).toBeInTheDocument();

    fireEvent.keyDown(input, { key: "Tab" });

    expect(close).toHaveBeenCalled();

    fireEvent.click(input);

    fireEvent.keyDown(input, { key: "ArrowDown" });

    const firstOption = screen.getByText(suggestions[0].label);

    fireEvent.keyDown(firstOption, { key: "Enter" });

    expect(handleSuggestionClick).toHaveBeenCalledWith(suggestions[0].value);
  });

  it("caps the rendered matches and reports how many more exist", () => {
    const many: SuggestionValue[] = Array.from(
      { length: MAX_VISIBLE_SUGGESTIONS + 2 },
      (_, index) => ({ label: `option-${index}`, value: `${index}` })
    );

    render(
      <>
        <input ref={ref} />
        <SuggestionsPopover
          suggestions={many}
          handleSuggestionClick={handleSuggestionClick}
          filter="option"
          close={close}
          isOpen={isOpen}
          ref={ref}
        />
      </>
    );

    expect(screen.getAllByRole("menuitem")).toHaveLength(MAX_VISIBLE_SUGGESTIONS);
    expect(
      screen.getByText(
        words("inventory.form.suggestions.moreResults")(MAX_VISIBLE_SUGGESTIONS, many.length)
      )
    ).toBeInTheDocument();
  });

  it("omits the more-results footer when every match fits", () => {
    render(
      <>
        <input ref={ref} />
        <SuggestionsPopover
          suggestions={suggestions}
          handleSuggestionClick={handleSuggestionClick}
          filter=""
          close={close}
          isOpen={isOpen}
          ref={ref}
        />
      </>
    );

    expect(screen.getAllByRole("menuitem")).toHaveLength(suggestions.length);
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });
});
