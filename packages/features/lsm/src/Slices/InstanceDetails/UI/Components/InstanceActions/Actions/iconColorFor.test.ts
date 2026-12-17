import { iconColorFor } from "./iconColorFor";

describe("iconColorFor", () => {
  it("colors the danger and warning variants", () => {
    expect(iconColorFor("danger")).toBe(
      "var(--pf-t--global--icon--color--status--danger--default)"
    );
    expect(iconColorFor("warning")).toBe(
      "var(--pf-t--global--icon--color--status--warning--default)"
    );
  });

  it("leaves other variants and no variant to the default color", () => {
    expect(iconColorFor("primary")).toBeUndefined();
    expect(iconColorFor()).toBeUndefined();
  });
});
