"use strict";

const { buildTwseStockUrl, getRequestSearch } = require("../../lib/twseProxy");

module.exports = async function handler(req, res) {
  if (req.method && req.method !== "GET" && req.method !== "HEAD") {
    res.setHeader("Allow", "GET, HEAD");
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  try {
    const upstreamUrl = buildTwseStockUrl(req.query.path, getRequestSearch(req));
    const upstreamResponse = await fetch(upstreamUrl, {
      method: req.method || "GET",
      headers: {
        Accept: "application/json,text/plain,*/*",
        "User-Agent": "Mozilla/5.0 (compatible; stock-analysis-tw/1.0; +https://vercel.com)",
      },
      redirect: "follow",
    });

    const contentType = upstreamResponse.headers.get("content-type") || "application/json";
    const body = Buffer.from(await upstreamResponse.arrayBuffer());

    res.status(upstreamResponse.status);
    res.setHeader("Content-Type", contentType);
    res.setHeader("Cache-Control", "no-store");
    res.send(body);
  } catch (error) {
    console.error("TWSE proxy failed", error);
    res.status(502).json({
      error: "Failed to fetch TWSE stock info",
      message: error instanceof Error ? error.message : String(error),
    });
  }
};
