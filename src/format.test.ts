import { describe, expect, it } from "vitest";
import { formatNumber, formatPercent, formatSignedNumber, pnlTone } from "./format";

describe("formatNumber", () => {
  it("groups thousands for TWD amounts", () => {
    expect(formatNumber(1234567)).toBe("1,234,567");
  });

  it("keeps a fixed number of decimals", () => {
    expect(formatNumber(46.7, 2)).toBe("46.70");
  });
});

describe("formatSignedNumber", () => {
  it("prefixes gains and losses", () => {
    expect(formatSignedNumber(1200)).toBe("+1,200");
    expect(formatSignedNumber(-80.5, 1)).toBe("-80.5");
    expect(formatSignedNumber(0)).toBe("0");
  });
});

describe("formatPercent", () => {
  it("formats signed percentages", () => {
    expect(formatPercent(3.2)).toBe("+3.20%");
    expect(formatPercent(-1)).toBe("-1.00%");
    expect(formatPercent(0)).toBe("0.00%");
  });
});

describe("pnlTone", () => {
  it("maps Taiwan P&L direction", () => {
    expect(pnlTone(1)).toBe("up");
    expect(pnlTone(-1)).toBe("down");
    expect(pnlTone(0)).toBe("flat");
  });
});
