# stock-analysis-tw

自選股交易紀錄價值分析。匯入元大交易 Excel，計算庫存、成本與損益，並透過證交所行情更新市價。

## 開發

需要 Node.js 22.12 以上。

```bash
yarn install
yarn start
yarn test
yarn test:coverage
yarn format
yarn format:check
```

開發伺服器在 [http://localhost:3000](http://localhost:3000)。`/stock` 會代理到 `https://mis.twse.com.tw`。`yarn format` 會用 Prettier 整理程式碼，`yarn test:coverage` 會把覆蓋率報告寫到 `coverage/`。

## 正式建置

```bash
yarn build
yarn server
```

`yarn build` 會輸出到 `build/`。`yarn server` 會提供靜態檔，並同樣代理 `/stock`。預設監聽 80 port，可用 `PORT` 覆寫。

## GitHub Pages

合併到 `master` 後，GitHub Actions 會建置並用 Pages artifact 發布網站：[https://chehao.github.io/stock-analysis-tw/](https://chehao.github.io/stock-analysis-tw/)。

第一次部署前，到倉庫 **Settings → Pages → Build and deployment → Source**，改成 **GitHub Actions**。目前這個倉庫仍設成從 `gh-pages` branch 發布，不改的話 `actions/deploy-pages` 無法上線。

GitHub Pages 只能提供靜態檔，不能代理證交所行情。線上頁面可以匯入 Excel 並顯示庫存，即時市價仍需要本機或伺服器上的 `yarn server`。

試算表解析使用 SheetJS 官方 CDN 上的 `xlsx` 0.20.3，因為 npm registry 上的版本未包含已知漏洞修補。
