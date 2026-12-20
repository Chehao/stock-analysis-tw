"use strict";

const express = require("express");
const compression = require("compression");
const httpProxy = require("http-proxy");
const path = require("path");

const PORT = Number(process.env.PORT) || 80;
const HOST = "0.0.0.0";
const apiUrl = "https://mis.twse.com.tw";
const buildPath = path.join(__dirname, "build");

const app = express();
const apiProxy = httpProxy.createProxyServer();

app.use(compression());

app.all("/stock/{*path}", function (req, res) {
  apiProxy.web(req, res, {
    target: apiUrl,
    secure: false,
    proxyTimeout: 1800000,
    changeOrigin: true,
  });
});

apiProxy.on("error", function (error) {
  console.log(error);
});

app.use(express.static(buildPath));

app.use(function (req, res) {
  res.sendFile(path.join(buildPath, "index.html"));
});

app.listen(PORT, HOST);
console.log(`Running on http://${HOST}:${PORT}`);
