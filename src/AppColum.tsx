import { createColumnHelper } from "@tanstack/react-table";
import moment from "moment";
import { Badge, Button } from "react-bootstrap";
import { HoldingRow, TransactionRow } from "./portfolio";
import { AppTableFeatures } from "./tableFeatures";

declare module "@tanstack/table-core" {
  interface ColumnMeta<TFeatures, TData> {
    headerStyle?: React.CSSProperties;
    cellStyle?: React.CSSProperties;
  }
}

export const upDownFormat = (cell: number) => {
  const value =
    cell > 0 ? (
      <Badge bg="danger">{numberFormat(cell)}</Badge>
    ) : cell < 0 ? (
      <Badge bg="success">{numberFormat(cell)}</Badge>
    ) : (
      <Badge bg="light" text="dark">
        0
      </Badge>
    );
  return <h5>{value}</h5>;
};

export const upDownFormatPercentage = (cell: number) => {
  const value =
    cell > 0 ? (
      <Badge bg="danger">{cell}%</Badge>
    ) : cell < 0 ? (
      <Badge bg="success">{cell}%</Badge>
    ) : (
      <Badge bg="light" text="dark">
        0%
      </Badge>
    );
  return <h5>{value}</h5>;
};

export const numberFormat = (value: number, fixed = 0) => {
  return (value || 0).toFixed(fixed);
};

const transactionHelper = createColumnHelper<AppTableFeatures, TransactionRow>();
const holdingHelper = createColumnHelper<AppTableFeatures, HoldingRow>();

export const columns = transactionHelper.columns([
  transactionHelper.accessor("id", {
    header: "ID",
    meta: { headerStyle: { width: "40px" }, cellStyle: { width: "40px" } },
  }),
  transactionHelper.accessor("成交", {
    header: "成交日期",
    cell: (info) => moment(info.getValue()).format("YYYY-MM-DD"),
  }),
  transactionHelper.accessor("股票", {
    header: "股票",
    meta: { headerStyle: { width: "120px" }, cellStyle: { width: "120px" } },
  }),
  transactionHelper.accessor("買賣別", {
    header: "買賣別",
    enableSorting: false,
    cell: (info) => (
      <span style={{ color: info.getValue() === "買" ? "red" : "green" }}>{info.getValue()}</span>
    ),
  }),
  transactionHelper.accessor("成交_1", {
    header: "成交量",
  }),
  transactionHelper.accessor("成交價", {
    header: "成交價",
    enableSorting: false,
  }),
  transactionHelper.accessor("價金", {
    header: "價金",
  }),
  transactionHelper.accessor("手續費", {
    header: "手續費",
  }),
  transactionHelper.accessor("交易稅", {
    header: "交易稅",
  }),
  transactionHelper.accessor("應收", {
    header: "應收",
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
      meta: { headerStyle: { width: "120px" }, cellStyle: { width: "120px" } },
      cell: (info) => {
        const row = info.row.original;
        return (
          <Button
            variant="link"
            onClick={() => {
              setStockDetail(row.明細 || []);
              setModalShow(true);
            }}
          >
            {info.getValue()}
          </Button>
        );
      },
    }),
    holdingHelper.accessor("市價", {
      header: "市價",
      meta: { headerStyle: { width: "50px" }, cellStyle: { width: "50px" } },
    }),
    holdingHelper.accessor("均價", {
      header: "均價",
      meta: { headerStyle: { width: "50px" }, cellStyle: { width: "50px" } },
      cell: (info) => {
        const cell = info.getValue() || 0;
        const row = info.row.original;
        if (cell > 0) {
          if (row.市價 && row.市價 > cell) {
            return <Badge bg="danger">{numberFormat(cell, 2)}</Badge>;
          }
          if (row.市價 && row.市價 < cell) {
            return <Badge bg="success">{numberFormat(cell, 2)}</Badge>;
          }
          return (
            <Badge bg="light" text="dark">
              {numberFormat(cell, 2)}
            </Badge>
          );
        }
        return 0;
      },
    }),
    holdingHelper.accessor("成本", {
      header: "成本",
      meta: {
        headerStyle: { width: "90px", textAlign: "right" },
        cellStyle: { width: "90px", textAlign: "right" },
      },
      cell: (info) => numberFormat(info.getValue() || 0),
    }),
    holdingHelper.accessor("股數", {
      header: "股數",
      meta: {
        headerStyle: { width: "90px", textAlign: "right" },
        cellStyle: { width: "90px", textAlign: "right" },
      },
      cell: (info) => numberFormat(info.getValue() || 0),
    }),
    holdingHelper.accessor("市值", {
      header: "市值",
      meta: {
        headerStyle: { width: "90px", textAlign: "right" },
        cellStyle: { width: "90px", textAlign: "right" },
      },
      cell: (info) => numberFormat(info.getValue() || 0),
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
        headerStyle: { width: "90px", textAlign: "right" },
        cellStyle: { width: "90px", textAlign: "right" },
      },
      cell: (info) => upDownFormat(info.getValue() || 0),
    }),
    holdingHelper.accessor("損益", {
      header: "已實現損益",
      meta: {
        headerStyle: { width: "90px", textAlign: "right" },
        cellStyle: { width: "90px", textAlign: "right" },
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
  }),
  transactionHelper.accessor("未實現損益", {
    header: "未實現損益",
    cell: (info) => upDownFormat(info.getValue() || 0),
  }),
];
