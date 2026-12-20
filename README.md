# stock-analysis-tw

自選股交易紀錄價值分析。匯入元大交易 Excel，計算庫存、成本與損益，並透過證交所行情更新市價。

## 開發

需要 Node.js 22.12 以上。

```bash
yarn install
yarn start
yarn test
```

開發伺服器在 [http://localhost:3000](http://localhost:3000)。`/stock` 會代理到 `https://mis.twse.com.tw`。

## 正式建置

```bash
yarn build
yarn server
```

`yarn build` 會輸出到 `build/`。`yarn server` 會提供靜態檔，並同樣代理 `/stock`。預設監聽 80 port，可用 `PORT` 覆寫。

試算表解析使用 SheetJS 官方 CDN 上的 `xlsx` 0.20.3，因為 npm registry 上的版本未包含已知漏洞修補。
