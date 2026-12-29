import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { words } from "@inmanta/web-console-core";
import { PreviousNextButtons } from "./PreviousNextButtons";

describe("PreviousNextButtons", () => {
  it("goes to the previous and the next item", async () => {
    const onPrevious = vi.fn();
    const onNext = vi.fn();

    render(<PreviousNextButtons onPrevious={onPrevious} onNext={onNext} />);

    await userEvent.click(screen.getByRole("button", { name: words("previous") }));

    expect(onPrevious).toHaveBeenCalledTimes(1);
    expect(onNext).not.toHaveBeenCalled();

    await userEvent.click(screen.getByRole("button", { name: words("next") }));

    expect(onNext).toHaveBeenCalledTimes(1);
  });

  it("disables only the button without an item to go to", () => {
    render(<PreviousNextButtons onPrevious={null} onNext={vi.fn()} />);

    expect(screen.getByRole("button", { name: words("previous") })).toHaveAttribute(
      "aria-disabled",
      "true"
    );
    expect(screen.getByRole("button", { name: words("next") })).not.toHaveAttribute(
      "aria-disabled",
      "true"
    );
  });
});
