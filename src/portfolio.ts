import * as XLSX from "xlsx";

export const DISCOUNT = 0.6;
export const HANDLING_FEE = 0.001425;
export const TRANSACTION_TAX = 0.003;

export interface TransactionRow {
  id: number;
  成交: Date;
  股票: string;
  交易: string;
  買賣別: string;
  交易_1: string;
  成交_1: number;
  成交價: number;
  價金: number;
  手續費: number;
  交易稅: number;
  應收: number;
  融資金額: number;
  自備款: number;
  融資券: number;
  融券: number;
  標借費: number;
  利息: number;
  二代健保: number;
  損益: number;
  交割日: Date;
  幣別: string;
  市價: number;
  均價: number;
  股數: number;
  目前損益?: number;
  明細: TransactionRow[];
  未實現損益?: number;
  庫存數: number;
  庫存成本: number;
  配息?: number;
}

export interface HoldingRow {
  股票: string;
  明細?: TransactionRow[];
  股數?: number;
  成本?: number;
  均價?: number;
  損益?: number;
  配息?: number;
  市價?: number;
  市值?: number;
  目前損益?: number;
  未實現損益?: number;
}

export function parseStockNo(stockName: string): string {
  return stockName.split("]")[0].split("[")[1];
}

export function rowsFromWorkbook(workbook: XLSX.WorkBook): TransactionRow[] {
  let data: object[] = [];
  for (const sheet in workbook.Sheets) {
    if (Object.prototype.hasOwnProperty.call(workbook.Sheets, sheet)) {
      data = data.concat(XLSX.utils.sheet_to_json(workbook.Sheets[sheet]));
    }
  }
  return data.slice(1).map((row, index) => ({ id: index, ...(row as object) })) as TransactionRow[];
}

export function groupHoldings(rows: TransactionRow[]): Record<string, HoldingRow> {
  const grouped = new Map<string, TransactionRow[]>();
  for (const row of rows) {
    const current = grouped.get(row.股票) ?? [];
    current.push(row);
    grouped.set(row.股票, current);
  }

  const holdings: Record<string, HoldingRow> = {};
  for (const [stock, details] of grouped) {
    const sellShares = details.filter((row) => row.買賣別 === "賣");
    const sellSharesNum = sellShares
      .map((row) => row.成交_1)
      .reduce((sum, shares) => sum + shares, 0);
    const income = sellShares.map((row) => row.損益).reduce((sum, value) => sum + value, 0);
    const dividend = details
      .filter((row) => row.買賣別 === "配息")
      .map((row) => row.損益)
      .reduce((sum, value) => sum + value, 0);

    let totalMatchShare = 0;
    let remainingCost = 0;
    const detailRows = details.map((row) => {
      let remainingShares = 0;
      if (row.買賣別 === "買" || row.買賣別 === "配股") {
        totalMatchShare += row.成交_1;
        if (totalMatchShare > sellSharesNum) {
          if (totalMatchShare - sellSharesNum < row.成交_1) {
            remainingShares = totalMatchShare - sellSharesNum;
            remainingCost =
              remainingCost - remainingShares * (row.成交價 + row.手續費 / row.成交_1);
          } else {
            remainingShares = row.成交_1;
            remainingCost = remainingCost + row.應收;
          }
        }
      }
      return {
        ...row,
        庫存數: remainingShares,
        庫存成本: row.成交價 * remainingShares * (1 + HANDLING_FEE * DISCOUNT),
      };
    });

    const totalShares = detailRows
      .map((row) => row.庫存數 || 0)
      .reduce((sum, shares) => sum + shares, 0);

    holdings[stock] = {
      股票: stock,
      明細: detailRows,
      股數: totalShares,
      成本: -remainingCost,
      均價: Math.round((-remainingCost / totalShares) * 100) / 100,
      損益: income,
      配息: dividend,
    };
  }

  return holdings;
}

export function applyMarketPrice(holding: HoldingRow, price: number): HoldingRow {
  const details = (holding.明細 ?? []).map((row) => {
    if (row.買賣別 === "買" || row.買賣別 === "配股") {
      return {
        ...row,
        市價: price,
        未實現損益: price * row.庫存數 * (1 - HANDLING_FEE - TRANSACTION_TAX) - row.庫存成本,
      };
    }
    return { ...row, 市價: price };
  });

  const unrealized = details
    .map((row) => row.未實現損益 || 0)
    .reduce((sum, value) => sum + value, 0);
  const realized = details.map((row) => row.損益 || 0).reduce((sum, value) => sum + value, 0);
  const remaining = details.map((row) => row.庫存數 || 0).reduce((sum, value) => sum + value, 0);

  details.push({
    id: -1,
    股票: "總計",
    庫存數: remaining,
    損益: realized,
    未實現損益: unrealized,
  } as TransactionRow);

  return {
    ...holding,
    股數: remaining,
    市價: price,
    市值: price * remaining,
    目前損益: holding.均價 ? Math.round(((price - holding.均價) / holding.均價) * 10000) / 100 : 0,
    未實現損益: unrealized,
    明細: details,
  };
}

export function summarizeHoldings(holdings: HoldingRow[]): HoldingRow {
  const totalCost = holdings.map((row) => row.成本 || 0).reduce((sum, value) => sum + value, 0);
  const totalValue = holdings.map((row) => row.市值 || 0).reduce((sum, value) => sum + value, 0);
  const totalIncome = holdings.map((row) => row.損益 || 0).reduce((sum, value) => sum + value, 0);
  const totalShares = holdings.map((row) => row.股數 || 0).reduce((sum, value) => sum + value, 0);
  const totalUnrealized = holdings
    .map((row) => row.未實現損益 || 0)
    .reduce((sum, value) => sum + value, 0);
  const totalDividend = holdings.map((row) => row.配息 || 0).reduce((sum, value) => sum + value, 0);

  return {
    股票: "總計",
    股數: totalShares,
    成本: totalCost,
    市值: totalValue,
    目前損益: Math.round((totalUnrealized / totalCost) * 10000) / 100,
    未實現損益: totalUnrealized,
    損益: totalIncome,
    配息: totalDividend,
  };
}
