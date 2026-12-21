import React from "react";
import { createRoot } from "react-dom/client";
import "./index.scss";
import App from "./App";
import { applyTheme, readStoredTheme } from "./theme";

applyTheme(readStoredTheme());

const rootElement = document.getElementById("root");
if (!rootElement) {
  throw new Error("找不到 #root");
}

createRoot(rootElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
