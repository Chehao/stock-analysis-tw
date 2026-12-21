import { createColumnHelper } from "@tanstack/react-table";
import moment from "moment";
import { formatNumber, formatPercent, formatSignedNumber, pnlTone } from "./format";
import { HoldingRow, TransactionRow } from "./portfolio";
import { AppTableFeatures } from "./tableFeatures";

declare module "@tanstack/table-core" {
  interface ColumnMeta<TFeatures, TData> {
    headerStyle?: React.CSSProperties;
    cellStyle?: React.CSSProperties;
  }
}

export const numberFormat = (value: number, fixed = 0) => {
  return formatNumber(value || 0, fixed);
};

const PnlValue = ({ value, percent = false }: { value: number; percent?: boolean }) => (
  <span className={`pnl-value is-${pnlTone(value)}`}>
    {percent ? formatPercent(value) : formatSignedNumber(value)}
  </span>
);

export const upDownFormat = (cell: number) => <PnlValue value={cell || 0} />;

export const upDownFormatPercentage = (cell: number) => <PnlValue value={cell || 0} percent />;

const transactionHelper = createColumnHelper<AppTableFeatures, TransactionRow>();
const holdingHelper = createColumnHelper<AppTableFeatures, HoldingRow>();

export const columns = transactionHelper.columns([
  transactionHelper.accessor("id", {
    header: "ID",
    meta: { headerStyle: { width: "48px" }, cellStyle: { width: "48px" } },
    cell: (info) => (info.row.original.股票 === "總計" ? "" : info.getValue()),
  }),
  transactionHelper.accessor("成交", {
    header: "成交日期",
    cell: (info) =>
      info.row.original.股票 === "總計" ? "" : moment(info.getValue()).format("YYYY-MM-DD"),
  }),
  transactionHelper.accessor("股票", {
    header: "股票",
    meta: { headerStyle: { width: "140px" }, cellStyle: { width: "140px" } },
  }),
  transactionHelper.accessor("買賣別", {
    header: "買賣別",
    enableSorting: false,
    cell: (info) => {
      const side = info.getValue();
      const tone = side === "買" ? "is-up" : side === "賣" ? "is-down" : "is-flat";
      return <span className={tone}>{side}</span>;
    },
  }),
  transactionHelper.accessor("成交_1", {
    header: "成交量",
    cell: (info) => formatNumber(info.getValue()),
  }),
  transactionHelper.accessor("成交價", {
    header: "成交價",
    enableSorting: false,
    cell: (info) => formatNumber(info.getValue(), 2),
  }),
  transactionHelper.accessor("價金", {
    header: "價金",
    cell: (info) => formatNumber(info.getValue()),
  }),
  transactionHelper.accessor("手續費", {
    header: "手續費",
    cell: (info) => formatNumber(info.getValue()),
  }),
  transactionHelper.accessor("交易稅", {
    header: "交易稅",
    cell: (info) => formatNumber(info.getValue()),
  }),
  transactionHelper.accessor("應收", {
    header: "應收",
    cell: (info) => formatNumber(info.getValue()),
  }),
  transactionHelper.accessor("損益", {
    header: "損益",
    cell: (info) => upDownFormat(info.getValue()),
  }),
]);

export const groupColumns = (
  setModalShow: (v: boolean) => void,
  setStockDetail: (detail: TransactionRow[]) => void,
) =>
  holdingHelper.columns([
    holdingHelper.accessor("股票", {
      header: "股票",
      meta: { headerStyle: { width: "140px" }, cellStyle: { width: "140px" } },
      cell: (info) => {
        const row = info.row.original;
        if (info.getValue() === "總計") {
          return <strong>{info.getValue()}</strong>;
        }
        return (
          <button
            type="button"
            className="stock-link"
            onClick={() => {
              setStockDetail(row.明細 || []);
              setModalShow(true);
            }}
          >
            {info.getValue()}
          </button>
        );
      },
    }),
    holdingHelper.accessor("市價", {
      header: "市價",
      meta: { headerStyle: { width: "72px" }, cellStyle: { width: "72px" } },
      cell: (info) => formatNumber(info.getValue() || 0, 2),
    }),
    holdingHelper.accessor("均價", {
      header: "均價",
      meta: { headerStyle: { width: "72px" }, cellStyle: { width: "72px" } },
      cell: (info) => formatNumber(info.getValue() || 0, 2),
    }),
    holdingHelper.accessor("成本", {
      header: "成本",
      meta: {
        headerStyle: { width: "100px", textAlign: "right" },
        cellStyle: { width: "100px", textAlign: "right" },
      },
      cell: (info) => formatNumber(info.getValue() || 0),
    }),
    holdingHelper.accessor("股數", {
      header: "股數",
      meta: {
        headerStyle: { width: "90px", textAlign: "right" },
        cellStyle: { width: "90px", textAlign: "right" },
      },
      cell: (info) => formatNumber(info.getValue() || 0),
    }),
    holdingHelper.accessor("市值", {
      header: "市值",
      meta: {
        headerStyle: { width: "110px", textAlign: "right" },
        cellStyle: { width: "110px", textAlign: "right" },
      },
      cell: (info) => formatNumber(info.getValue() || 0),
    }),
    holdingHelper.accessor("目前損益", {
      header: "損益%",
      meta: {
        headerStyle: { width: "90px", textAlign: "right" },
        cellStyle: { width: "90px", textAlign: "right" },
      },
      cell: (info) => upDownFormatPercentage(info.getValue() || 0),
    }),
    holdingHelper.accessor("未實現損益", {
      header: "未實現損益",
      meta: {
        headerStyle: { width: "110px", textAlign: "right" },
        cellStyle: { width: "110px", textAlign: "right" },
      },
      cell: (info) => upDownFormat(info.getValue() || 0),
    }),
    holdingHelper.accessor("損益", {
      header: "已實現損益",
      meta: {
        headerStyle: { width: "110px", textAlign: "right" },
        cellStyle: { width: "110px", textAlign: "right" },
      },
      cell: (info) => upDownFormat(info.getValue() || 0),
    }),
    holdingHelper.accessor("配息", {
      header: "配息",
      meta: {
        headerStyle: { width: "90px", textAlign: "right" },
        cellStyle: { width: "90px", textAlign: "right" },
      },
      cell: (info) => upDownFormat(info.getValue() || 0),
    }),
  ]);

export const detailColumns = [
  ...columns,
  transactionHelper.accessor("庫存數", {
    header: "庫存數",
    cell: (info) => formatNumber(info.getValue() || 0),
  }),
  transactionHelper.accessor("未實現損益", {
    header: "未實現損益",
    cell: (info) => upDownFormat(info.getValue() || 0),
  }),
];
