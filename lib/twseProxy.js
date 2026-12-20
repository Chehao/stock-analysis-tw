"use strict";

const TWSE_STOCK_ORIGIN = "https://mis.twse.com.tw";

function normalizePathSegments(pathSegments) {
  if (Array.isArray(pathSegments)) {
    return pathSegments.filter(Boolean).join("/");
  }
  if (typeof pathSegments === "string") {
    return pathSegments.replace(/^\/+/, "");
  }
  return "";
}

function buildTwseStockUrl(pathSegments, search = "") {
  const path = normalizePathSegments(pathSegments);
  if (!path) {
    throw new Error("Missing TWSE stock path");
  }

  const query = !search || search === "?" ? "" : search.startsWith("?") ? search : `?${search}`;

  return `${TWSE_STOCK_ORIGIN}/stock/${path}${query}`;
}

function getRequestSearch(req) {
  if (typeof req.url === "string") {
    const queryIndex = req.url.indexOf("?");
    if (queryIndex >= 0) {
      return req.url.slice(queryIndex);
    }
  }

  if (req.query && typeof req.query === "object") {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(req.query)) {
      if (key === "path") {
        continue;
      }
      if (Array.isArray(value)) {
        for (const item of value) {
          params.append(key, String(item));
        }
      } else if (value != null) {
        params.append(key, String(value));
      }
    }
    const serialized = params.toString();
    return serialized ? `?${serialized}` : "";
  }

  return "";
}

module.exports = {
  TWSE_STOCK_ORIGIN,
  buildTwseStockUrl,
  getRequestSearch,
  normalizePathSegments,
};
