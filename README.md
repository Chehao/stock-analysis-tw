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

## Vercel（建議：前端 + 行情代理）

此專案已設定可部署到 [Vercel](https://vercel.com/) Hobby：靜態前端與證交所即時行情代理同源，前端仍呼叫 `/stock/...`，不會撞 CORS。

### 匯入 Repo 時建議設定

| 項目                  | 值                                               |
| --------------------- | ------------------------------------------------ |
| Framework Preset      | Vite（通常會自動偵測）                           |
| Build Command         | `yarn build`（`vercel.json` 已寫入，可留空沿用） |
| Output Directory      | `build`（`vercel.json` 已寫入，可留空沿用）      |
| Install Command       | `yarn install`（預設即可）                       |
| Root Directory        | `.`（倉庫根目錄）                                |
| Node.js Version       | 22.x（對應 `package.json` engines）              |
| Environment Variables | **不需要**（行情代理沒有 API key）               |

`vercel.json` 會把 `/stock/:path*` rewrite 到 Serverless Function `api/stock/[...path].js`，其餘未命中靜態檔的路徑 fallback 到 `index.html`（SPA）。

本機開發仍用 `yarn start`（Vite 內建 `/stock` proxy），不需改前端程式。可選：本機用 `npx vercel dev` 驗證 Serverless 路徑。

### 注意事項

- Vercel Hobby 有 Serverless 執行時間與流量限制；證交所行情若變慢或回傳非 JSON，前端會看到更新失敗。
- 證交所 `mis.twse.com.tw` 屬外部依賴，偶發連線失敗時代理會回 `502`。
- GitHub Pages 仍可只發靜態站；Pages **無法**跑這個代理。要線上即時市價請用 Vercel（或自架 `yarn server`）。

## GitHub Pages

合併到 `master` 後，GitHub Actions 會建置並用 Pages artifact 發布網站：[https://chehao.github.io/stock-analysis-tw/](https://chehao.github.io/stock-analysis-tw/)。

第一次部署前，到倉庫 **Settings → Pages → Build and deployment → Source**，改成 **GitHub Actions**。目前這個倉庫仍設成從 `gh-pages` branch 發布，不改的話 `actions/deploy-pages` 無法上線。

GitHub Pages 只能提供靜態檔，不能代理證交所行情。線上頁面可以匯入 Excel 並顯示庫存，即時市價仍需要 Vercel 或本機／伺服器上的 `yarn server`。

試算表解析使用 SheetJS 官方 CDN 上的 `xlsx` 0.20.3，因為 npm registry 上的版本未包含已知漏洞修補。
