import React, { useEffect, useMemo, useState } from "react";
import { Tab, Tabs } from "react-bootstrap";
import { useDropzone } from "react-dropzone";
import * as XLSX from "xlsx";
import "./App.css";
import { columns, groupColumns } from "./AppColum";
import DataTable from "./DataTable";
import {
  applyMarketPrice,
  groupHoldings,
  HoldingRow,
  parseStockNo,
  rowsFromWorkbook,
  summarizeHoldings,
  TransactionRow,
} from "./portfolio";
import { parseTwsePrice } from "./quotes";
import StockDetailModal from "./StockDetailModal";
import SummaryCards from "./SummaryCards";
import { applyTheme, readStoredTheme, Theme } from "./theme";

export type { HoldingRow, TransactionRow };

function loadStoredGroupData(): { [key: string]: HoldingRow } {
  const raw = localStorage.getItem("group-stock");
  return raw ? JSON.parse(raw) : {};
}

function loadStoredTransactions(): TransactionRow[] {
  const raw = localStorage.getItem("stock");
  return raw ? JSON.parse(raw) : [];
}

async function refreshQuotes(groupData: { [key: string]: HoldingRow }) {
  const holdings = Object.keys(groupData)
    .filter((key) => key !== "總損益")
    .map((key) => groupData[key])
    .filter((holding) => holding?.股票 && holding.股票 !== "總計");

  const priced = await Promise.all(
    holdings.map((holding) => {
      const stockNo = parseStockNo(holding.股票);
      const url = `/stock/api/getStockInfo.jsp?ex_ch=tse_${stockNo}.tw&json=1&delay=0&_=`;
      return fetch(url)
        .then((response) => {
          if (!response.ok) {
            throw new Error(`Quote request failed: ${response.status}`);
          }
          return response.json();
        })
        .then((payload) => {
          const price = parseTwsePrice(payload?.msgArray?.[0]);
          if (price == null) {
            throw new Error("Missing TWSE price");
          }
          return applyMarketPrice(holding, price);
        })
        .catch(() => ({ ...holding, 市值: 0, 未實現損益: 0, 目前損益: 0 }));
    }),
  );

  const nextGroup = priced.reduce<{ [key: string]: HoldingRow }>((obj, item) => {
    obj[item.股票] = item;
    return obj;
  }, {});
  nextGroup["總損益"] = summarizeHoldings(priced);
  return nextGroup;
}

const App: React.FC = () => {
  const [modalShow, setModalShow] = useState(false);
  const [stockDetail, setStockDetail] = useState<TransactionRow[]>([]);
  const [data, setData] = useState<TransactionRow[]>(loadStoredTransactions);
  const [groupData, setGroupData] = useState<{ [key: string]: HoldingRow }>(loadStoredGroupData);
  const [key, setKey] = useState("stock");
  const [theme, setTheme] = useState<Theme>(() => readStoredTheme());
  const [quoteStatus, setQuoteStatus] = useState<"idle" | "loading" | "ready" | "error">("idle");

  const holdingRows = useMemo(
    () =>
      Object.values(groupData).filter((row) => row?.股票 && row.股票 !== "總計") as HoldingRow[],
    [groupData],
  );
  const holdingColumns = useMemo(() => groupColumns(setModalShow, setStockDetail), []);
  const summary = groupData["總損益"];
  const holdingCount = holdingRows.filter((row) => row.股票 !== "總計").length;

  const persistAndQuote = async (
    rows: TransactionRow[],
    grouped: { [key: string]: HoldingRow },
  ) => {
    setData(rows);
    setGroupData(grouped);
    localStorage.setItem("stock", JSON.stringify(rows));
    localStorage.setItem("group-stock", JSON.stringify(grouped));
    setQuoteStatus("loading");
    try {
      const quoted = await refreshQuotes(grouped);
      setGroupData(quoted);
      localStorage.setItem("group-stock", JSON.stringify(quoted));
      setQuoteStatus("ready");
    } catch {
      setQuoteStatus("error");
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop: (acceptedFiles) => {
      const file = acceptedFiles[0];
      if (!file) {
        return;
      }
      const fileReader = new FileReader();
      fileReader.onload = (event: ProgressEvent<FileReader>) => {
        try {
          const result = event.target!.result;
          const workbook = XLSX.read(new Uint8Array(result as ArrayBuffer), {
            type: "array",
            cellDates: true,
          });
          const newData = rowsFromWorkbook(workbook);
          const newGroupData = groupHoldings(newData);
          void persistAndQuote(newData, newGroupData);
        } catch (e) {
          console.error(e);
        }
      };
      fileReader.readAsArrayBuffer(file);
    },
  });

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  useEffect(() => {
    const stored = loadStoredGroupData();
    if (Object.keys(stored).length === 0) {
      return;
    }
    setQuoteStatus("loading");
    refreshQuotes(stored)
      .then((quoted) => {
        setGroupData(quoted);
        localStorage.setItem("group-stock", JSON.stringify(quoted));
        setQuoteStatus("ready");
      })
      .catch(() => setQuoteStatus("error"));
  }, []);

  return (
    <div className="App">
      <div className="app-shell">
        <header className="app-header">
          <div>
            <p className="brand-kicker">持股總覽</p>
            <h1>自選股交易紀錄價值分析</h1>
          </div>
          <div className="header-actions">
            <button
              type="button"
              className="ghost-button"
              onClick={() => setTheme((current) => (current === "dark" ? "light" : "dark"))}
            >
              {theme === "dark" ? "淺色模式" : "深色模式"}
            </button>
          </div>
        </header>

        <SummaryCards summary={summary} holdingCount={holdingCount} />

        <section className="panel-card">
          <Tabs id="portfolio-tabs" activeKey={key} onSelect={(next) => next && setKey(next)}>
            <Tab eventKey="stock" title="股票庫存">
              <DataTable
                className="scroll-table"
                wrapperClassName="wrapper"
                data={holdingRows}
                columns={holdingColumns}
              />
              <StockDetailModal
                show={modalShow}
                data={stockDetail}
                onHide={() => setModalShow(false)}
              />
            </Tab>
            <Tab eventKey="transaction" title="交易明細">
              <DataTable data={data} columns={columns} />
            </Tab>
          </Tabs>
        </section>

        <section className="import-card">
          <div {...getRootProps({ className: `dropzone${isDragActive ? " is-active" : ""}` })}>
            <input {...getInputProps()} />
            <strong>匯入元大交易 Excel</strong>
            <p>
              {quoteStatus === "loading"
                ? "正在更新證交所即時行情…"
                : "拖拉或點擊選擇 .xlsx / .xls，匯入後會自動重算庫存並更新市價。"}
            </p>
          </div>
        </section>
      </div>
    </div>
  );
};

export default App;
