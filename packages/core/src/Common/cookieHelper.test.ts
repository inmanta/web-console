import { createCookie, getCookie, removeCookie } from "./cookieHelper";

describe("createCookie", () => {
  test("creates a new cookie with the specified name, value, and expiration time", () => {
    createCookie("testCookie", "testValue", 1);

    const cookieArray = document.cookie.split(";");
    const createdCookie = cookieArray.find((cookie) => cookie.includes("testCookie"));

    expect(createdCookie).toBeDefined();
    expect(createdCookie!.trim()).toEqual("testCookie=testValue");
  });
});

describe("getCookie", () => {
  test("retrieves the value of the specified cookie", () => {
    document.cookie = "testCookie=testValue; Path=/";

    const cookieValue = getCookie("testCookie");

    expect(cookieValue).toEqual("testValue");
  });

  test("returns null if the specified cookie is not found", () => {
    document.cookie = "";

    const cookieValue = getCookie("nonExistingCookie");

    expect(cookieValue).toBeNull();
  });
});

describe("removeCookie", () => {
  test("removes the specified cookie", () => {
    // Sets the cookie on the path createCookie uses.
    document.cookie = "testCookie=testValue; Path=/";

    removeCookie("testCookie");

    const cookieValue = getCookie("testCookie");

    expect(cookieValue).toBeNull();
  });
});
