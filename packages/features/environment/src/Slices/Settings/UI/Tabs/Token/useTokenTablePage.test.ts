import { act, renderHook } from "@testing-library/react";
import { createRegisteredTokens } from "../../../Test/mockData";
import { TOKEN_TABLE_DEFAULT_PAGE_SIZE } from "./types";
import { useTokenTablePage } from "./useTokenTablePage";

describe("useTokenTablePage", () => {
  test("GIVEN the last page WHEN its only token is gone and a token is added again THEN the page before it stays shown", () => {
    const pageSize = TOKEN_TABLE_DEFAULT_PAGE_SIZE;
    const tokens = createRegisteredTokens(2 * pageSize + 1);
    const secondPage = tokens.slice(pageSize, 2 * pageSize);
    const { result, rerender } = renderHook(useTokenTablePage, { initialProps: tokens });

    act(() => result.current.paging.setPage(3));
    expect(result.current.tokensOnPage).toEqual(tokens.slice(2 * pageSize));

    rerender(tokens.slice(0, 2 * pageSize));
    expect(result.current.tokensOnPage).toEqual(secondPage);

    rerender(tokens);
    expect(result.current.tokensOnPage).toEqual(secondPage);
  });
});
