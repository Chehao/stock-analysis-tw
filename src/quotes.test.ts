import { describe, expect, it } from "vitest";
import { parseTwsePrice } from "./quotes";

describe("parseTwsePrice", () => {
  it("uses the last trade price when the market is open", () => {
    expect(parseTwsePrice({ z: "2190.0000", y: "2125.0000" })).toBe(2190);
  });

  it("falls back to the previous close before the open", () => {
    expect(parseTwsePrice({ z: "-", pz: "-", y: "2125.0000" })).toBe(2125);
  });

  it("returns undefined when no usable price exists", () => {
    expect(parseTwsePrice({ z: "-", y: "-" })).toBeUndefined();
    expect(parseTwsePrice(undefined)).toBeUndefined();
  });
});
