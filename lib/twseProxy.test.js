import { describe, expect, it } from "vitest";
import { buildTwseStockUrl, getRequestSearch, normalizePathSegments } from "./twseProxy.js";

describe("normalizePathSegments", () => {
  it("joins catch-all path arrays", () => {
    expect(normalizePathSegments(["api", "getStockInfo.jsp"])).toBe("api/getStockInfo.jsp");
  });

  it("strips leading slashes from strings", () => {
    expect(normalizePathSegments("/api/getStockInfo.jsp")).toBe("api/getStockInfo.jsp");
  });
});

describe("buildTwseStockUrl", () => {
  it("builds the upstream TWSE URL with query string", () => {
    expect(
      buildTwseStockUrl(["api", "getStockInfo.jsp"], "?ex_ch=tse_2330.tw&json=1&delay=0"),
    ).toBe("https://mis.twse.com.tw/stock/api/getStockInfo.jsp?ex_ch=tse_2330.tw&json=1&delay=0");
  });

  it("rejects empty paths", () => {
    expect(() => buildTwseStockUrl([])).toThrow("Missing TWSE stock path");
  });
});

describe("getRequestSearch", () => {
  it("prefers the raw request URL query", () => {
    expect(
      getRequestSearch({
        url: "/api/stock/api/getStockInfo.jsp?ex_ch=tse_2330.tw&json=1",
        query: { path: ["api", "getStockInfo.jsp"], ex_ch: "ignored" },
      }),
    ).toBe("?ex_ch=tse_2330.tw&json=1");
  });

  it("falls back to query object without the path param", () => {
    expect(
      getRequestSearch({
        query: {
          path: ["api", "getStockInfo.jsp"],
          ex_ch: "tse_2330.tw",
          json: "1",
        },
      }),
    ).toBe("?ex_ch=tse_2330.tw&json=1");
  });
});
