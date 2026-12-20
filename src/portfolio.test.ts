import * as XLSX from "xlsx";
import { describe, expect, it } from "vitest";
import {
  applyMarketPrice,
  groupHoldings,
  parseStockNo,
  rowsFromWorkbook,
  summarizeHoldings,
  TransactionRow,
} from "./portfolio";
import { numberFormat } from "./AppColum";

function trade(
  partial: Partial<TransactionRow> & Pick<TransactionRow, "股票" | "買賣別">,
): TransactionRow {
  return {
    id: 0,
    成交: new Date("2024-01-05"),
    交易: "整股",
    交易_1: "現股",
    成交_1: 0,
    成交價: 0,
    價金: 0,
    手續費: 0,
    交易稅: 0,
    應收: 0,
    融資金額: 0,
    自備款: 0,
    融資券: 0,
    融券: 0,
    標借費: 0,
    利息: 0,
    二代健保: 0,
    損益: 0,
    交割日: new Date("2024-01-09"),
    幣別: "新台幣",
    市價: 0,
    均價: 0,
    股數: 0,
    明細: [],
    庫存數: 0,
    庫存成本: 0,
    ...partial,
  };
}

describe("parseStockNo", () => {
  it("reads the code inside brackets", () => {
    expect(parseStockNo("[2330]台積電")).toBe("2330");
  });
});

describe("rowsFromWorkbook", () => {
  it("drops the first parsed row and assigns ids", () => {
    const sheet = XLSX.utils.aoa_to_sheet([
      ["股票", "買賣別", "成交_1"],
      ["略過", "買", 1],
      ["[2330]台積電", "買", 1000],
      ["[2882]國泰金", "買", 2000],
    ]);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, sheet, "交易");

    const rows = rowsFromWorkbook(workbook);

    expect(rows).toHaveLength(2);
    expect(rows[0]).toMatchObject({ id: 0, 股票: "[2330]台積電", 成交_1: 1000 });
    expect(rows[1]).toMatchObject({ id: 1, 股票: "[2882]國泰金", 成交_1: 2000 });
  });
});

describe("groupHoldings", () => {
  it("keeps the unsold lot after a later sale", () => {
    const holdings = groupHoldings([
      trade({
        股票: "[2330]台積電",
        買賣別: "買",
        成交_1: 1000,
        成交價: 580,
        手續費: 496,
        應收: -580496,
      }),
      trade({
        股票: "[2330]台積電",
        買賣別: "買",
        成交_1: 1000,
        成交價: 620,
        手續費: 530,
        應收: -620530,
      }),
      trade({
        股票: "[2330]台積電",
        買賣別: "賣",
        成交_1: 1000,
        成交價: 700,
        損益: 116806,
      }),
    ]);

    const tsmc = holdings["[2330]台積電"];
    expect(tsmc.股數).toBe(1000);
    expect(tsmc.成本).toBe(620530);
    expect(tsmc.均價).toBe(620.53);
    expect(tsmc.損益).toBe(116806);
    expect(tsmc.明細?.map((row) => row.庫存數)).toEqual([0, 1000, 0]);
  });

  it("keeps the unsold part of a partially sold lot", () => {
    const holdings = groupHoldings([
      trade({
        股票: "[2882]國泰金",
        買賣別: "買",
        成交_1: 2000,
        成交價: 45,
        手續費: 77,
        應收: -90077,
      }),
      trade({
        股票: "[2882]國泰金",
        買賣別: "賣",
        成交_1: 500,
        損益: 1200,
      }),
    ]);

    const holding = holdings["[2882]國泰金"];
    expect(holding.股數).toBe(1500);
    expect(holding.成本).toBeCloseTo(1500 * (45 + 77 / 2000), 6);
    expect(holding.明細?.[0].庫存數).toBe(1500);
    expect(holding.損益).toBe(1200);
  });

  it("counts dividends separately from realized profit", () => {
    const holdings = groupHoldings([
      trade({
        股票: "[2882]國泰金",
        買賣別: "買",
        成交_1: 2000,
        成交價: 45,
        手續費: 77,
        應收: -90077,
      }),
      trade({
        股票: "[2882]國泰金",
        買賣別: "配息",
        損益: 3500,
      }),
    ]);

    expect(holdings["[2882]國泰金"].配息).toBe(3500);
    expect(holdings["[2882]國泰金"].損益).toBe(0);
    expect(holdings["[2882]國泰金"].股數).toBe(2000);
  });

  it("treats a stock dividend as remaining shares", () => {
    const holdings = groupHoldings([
      trade({
        股票: "[2330]台積電",
        買賣別: "配股",
        成交_1: 100,
        成交價: 0,
        手續費: 0,
        應收: 0,
      }),
    ]);

    expect(holdings["[2330]台積電"].股數).toBe(100);
    expect(holdings["[2330]台積電"].明細?.[0].庫存數).toBe(100);
  });
});

describe("applyMarketPrice", () => {
  it("adds market value, unrealized profit, and a detail total row", () => {
    const holding = groupHoldings([
      trade({
        股票: "[2330]台積電",
        買賣別: "買",
        成交_1: 1000,
        成交價: 620,
        手續費: 530,
        應收: -620530,
      }),
    ])["[2330]台積電"];

    const priced = applyMarketPrice(holding, 700);
    const remainingCost = 620 * 1000 * (1 + 0.001425 * 0.6);
    const unrealized = 700 * 1000 * (1 - 0.001425 - 0.003) - remainingCost;

    expect(priced.市價).toBe(700);
    expect(priced.市值).toBe(700000);
    expect(priced.目前損益).toBe(Math.round(((700 - 620.53) / 620.53) * 10000) / 100);
    expect(priced.未實現損益).toBeCloseTo(unrealized, 6);
    expect(priced.明細?.at(-1)).toMatchObject({
      id: -1,
      股票: "總計",
      庫存數: 1000,
    });
  });
});

describe("summarizeHoldings", () => {
  it("adds cost, value, and profit across stocks", () => {
    const summary = summarizeHoldings([
      {
        股票: "[2330]台積電",
        股數: 1000,
        成本: 620530,
        市值: 700000,
        未實現損益: 70000,
        損益: 116806,
        配息: 0,
      },
      {
        股票: "[2882]國泰金",
        股數: 2000,
        成本: 90077,
        市值: 188400,
        未實現損益: 90000,
        損益: 0,
        配息: 3500,
      },
    ]);

    expect(summary).toMatchObject({
      股票: "總計",
      股數: 3000,
      成本: 710607,
      市值: 888400,
      損益: 116806,
      配息: 3500,
      未實現損益: 160000,
    });
    expect(summary.目前損益).toBe(Math.round((160000 / 710607) * 10000) / 100);
  });
});

describe("numberFormat", () => {
  it("formats missing values as zero", () => {
    expect(numberFormat(0)).toBe("0");
    expect(numberFormat(620.53, 2)).toBe("620.53");
  });
});
