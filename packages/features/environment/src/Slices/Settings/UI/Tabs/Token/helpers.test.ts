import { words } from "@inmanta/web-console-core";
import {
  createJwt,
  createRegisteredToken,
  createRegisteredTokens,
  getTimestampInDays,
} from "../../../Test/mockData";
import {
  formatClientTypes,
  getShortJti,
  getTokenJti,
  getTokensNewestFirst,
  getTokensOnPage,
  getTokenStatus,
  getTokenTableLastPage,
  isTokenExpiringSoon,
} from "./helpers";

describe("getTokenStatus", () => {
  const nowMs = Date.now();

  afterEach(() => vi.unstubAllEnvs());

  test.each`
    case                                | overrides                                                                     | expected
    ${"no expiry"}                      | ${{}}                                                                         | ${"active"}
    ${"an expiry in the future"}        | ${{ expires_at: getTimestampInDays(1) }}                                      | ${"active"}
    ${"an expiry in the past"}          | ${{ expires_at: getTimestampInDays(-1) }}                                     | ${"expired"}
    ${"a revocation date"}              | ${{ revoked_at: getTimestampInDays(-2) }}                                     | ${"revoked"}
    ${"a revocation and a past expiry"} | ${{ revoked_at: getTimestampInDays(-2), expires_at: getTimestampInDays(-1) }} | ${"revoked"}
  `("GIVEN a token with $case THEN its status is $expected", ({ overrides, expected }) => {
    expect(getTokenStatus(createRegisteredToken(overrides), nowMs)).toBe(expected);
  });

  test("GIVEN a browser east of UTC and an expiry without offset THEN the expiry is read as UTC", () => {
    vi.stubEnv("TZ", "Asia/Tokyo");
    const expiryInOneHourWithoutOffset = new Date(nowMs + 60 * 60 * 1000)
      .toISOString()
      .replace("Z", "");

    expect(
      getTokenStatus(createRegisteredToken({ expires_at: expiryInOneHourWithoutOffset }), nowMs)
    ).toBe("active");
  });
});

describe("isTokenExpiringSoon", () => {
  const nowMs = Date.now();

  test.each`
    case                                | overrides                                                                    | expected
    ${"no expiry"}                      | ${{}}                                                                        | ${false}
    ${"an expiry within 3 days"}        | ${{ expires_at: getTimestampInDays(2) }}                                     | ${true}
    ${"an expiry after 3 days"}         | ${{ expires_at: getTimestampInDays(4) }}                                     | ${false}
    ${"an expiry in the past"}          | ${{ expires_at: getTimestampInDays(-1) }}                                    | ${false}
    ${"a revocation and a near expiry"} | ${{ revoked_at: getTimestampInDays(-1), expires_at: getTimestampInDays(2) }} | ${false}
  `("GIVEN a token with $case THEN expiring soon is $expected", ({ overrides, expected }) => {
    expect(isTokenExpiringSoon(createRegisteredToken(overrides), nowMs)).toBe(expected);
  });
});

describe("getShortJti", () => {
  test("GIVEN a jti THEN its first 8 characters are returned", () => {
    expect(getShortJti("0123456789abcdef")).toBe("01234567");
  });
});

describe("getTokenJti", () => {
  test("GIVEN a token with a jti claim THEN the jti is returned", () => {
    expect(getTokenJti(createJwt({ jti: "abc", sub: "admin" }))).toBe("abc");
  });

  test.each`
    case                    | token
    ${"no jti claim"}       | ${createJwt({ sub: "admin" })}
    ${"a non string jti"}   | ${createJwt({ jti: 1 })}
    ${"no payload"}         | ${"tokenstring123"}
    ${"an invalid payload"} | ${"header.not-json.signature"}
  `("GIVEN a token with $case THEN undefined is returned", ({ token }) => {
    expect(getTokenJti(token)).toBeUndefined();
  });
});

describe("formatClientTypes", () => {
  test("GIVEN known and unknown client types THEN labels are joined and unknown types kept", () => {
    const separator = words("settings.tabs.token.clientTypes.separator");

    expect(formatClientTypes(["api", "compiler", "agent"])).toBe(
      [
        words("settings.tabs.token.clientTypes.api"),
        words("settings.tabs.token.clientTypes.compiler"),
        "agent",
      ].join(separator)
    );
  });
});

describe("getTokensNewestFirst", () => {
  test("GIVEN tokens issued in any order THEN the most recently issued comes first", () => {
    const oldest = createRegisteredToken({ jti: "oldest", issued_at: getTimestampInDays(-3) });
    const newest = createRegisteredToken({ jti: "newest", issued_at: getTimestampInDays(-1) });
    const middle = createRegisteredToken({ jti: "middle", issued_at: getTimestampInDays(-2) });

    expect(getTokensNewestFirst([oldest, newest, middle]).map((token) => token.jti)).toEqual([
      "newest",
      "middle",
      "oldest",
    ]);
  });
});

describe("getTokenTableLastPage", () => {
  test.each`
    tokenCount | pageSize | expected
    ${0}       | ${10}    | ${1}
    ${10}      | ${10}    | ${1}
    ${11}      | ${10}    | ${2}
    ${23}      | ${10}    | ${3}
    ${23}      | ${50}    | ${1}
  `(
    "GIVEN $tokenCount tokens and $pageSize per page THEN the last page is $expected",
    ({ tokenCount, pageSize, expected }) => {
      expect(getTokenTableLastPage(tokenCount, pageSize)).toBe(expected);
    }
  );
});

describe("getTokensOnPage", () => {
  const tokens = createRegisteredTokens(23);

  test("GIVEN the first page THEN the first 10 tokens are returned", () => {
    expect(getTokensOnPage(tokens, 1, 10)).toEqual(tokens.slice(0, 10));
  });

  test("GIVEN the last page THEN the remaining 3 tokens are returned", () => {
    expect(getTokensOnPage(tokens, 3, 10).map((token) => token.jti)).toEqual([
      "token-21",
      "token-22",
      "token-23",
    ]);
  });
});
