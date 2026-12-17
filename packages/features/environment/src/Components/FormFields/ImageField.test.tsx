import { screen, waitFor } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { words } from "@inmanta/web-console-core";
import { renderWithProviders } from "@inmanta/web-console-test-utils/Utils/renderWithProviders";
import { ImageField } from "./ImageField";

const label = "Icon";

const setup = (value: string) => {
  const onChange = vi.fn();

  renderWithProviders(<ImageField label={label} value={value} onChange={onChange} />);

  return { onChange };
};

describe("ImageField", () => {
  test("GIVEN an image file WHEN uploading it THEN the field returns it without the data scheme", async () => {
    const { onChange } = setup("");
    const file = new File(["<svg></svg>"], "icon.svg", { type: "image/svg+xml" });

    expect(
      screen.queryByRole("button", { name: words("environment.icon.remove") })
    ).not.toBeInTheDocument();

    await userEvent.upload(screen.getByLabelText(label), file);

    await waitFor(() =>
      expect(onChange).toHaveBeenCalledWith(expect.stringMatching(/^image\/svg\+xml;base64,/))
    );
  });

  test("GIVEN a file that isn't an image WHEN uploading it THEN the field shows why and keeps the icon", async () => {
    const { onChange } = setup("");
    const file = new File(["text"], "notes.txt", { type: "text/plain" });

    await userEvent.setup({ applyAccept: false }).upload(screen.getByLabelText(label), file);

    expect(screen.getByText(words("error.image.type")(file.name, file.type))).toBeVisible();
    expect(onChange).not.toHaveBeenCalled();
  });

  test("GIVEN an icon WHEN clicking Remove icon THEN the field returns an empty icon", async () => {
    const { onChange } = setup("image/png;base64,abc");

    await userEvent.click(screen.getByRole("button", { name: words("environment.icon.remove") }));

    expect(onChange).toHaveBeenCalledWith("");
  });
});
