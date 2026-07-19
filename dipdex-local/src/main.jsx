import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";

/* Storage shim — same API the Claude artifact used, backed by localStorage */
if (!window.storage) {
  const LS = window.localStorage;
  window.storage = {
    async get(key) {
      const v = LS.getItem("dipdex:" + key);
      if (v == null) throw new Error("key not found");
      return { key, value: v, shared: false };
    },
    async set(key, value) { LS.setItem("dipdex:" + key, value); return { key, value, shared: false }; },
    async delete(key) { LS.removeItem("dipdex:" + key); return { key, deleted: true, shared: false }; },
    async list(prefix = "") {
      const keys = [];
      for (let i = 0; i < LS.length; i++) {
        const k = LS.key(i);
        if (k && k.startsWith("dipdex:" + prefix)) keys.push(k.slice("dipdex:".length));
      }
      return { keys, prefix, shared: false };
    },
  };
}

/* API shim — injects your Anthropic key on api.anthropic.com calls.
   The key is asked for once and stored only in this browser's localStorage. */
const realFetch = window.fetch.bind(window);
window.fetch = async (url, opts = {}) => {
  if (typeof url === "string" && url.startsWith("https://api.anthropic.com")) {
    let key = localStorage.getItem("dipdex:anthropic-key");
    if (!key) {
      key = window.prompt(
        "Paste your Anthropic API key (console.anthropic.com → API keys).\nIt is stored only in this browser's localStorage."
      );
      if (key) localStorage.setItem("dipdex:anthropic-key", key.trim());
    }
    opts = {
      ...opts,
      headers: {
        ...(opts.headers || {}),
        "x-api-key": key || "",
        "anthropic-version": "2023-06-01",
        "anthropic-dangerous-direct-browser-access": "true",
      },
    };
  }
  return realFetch(url, opts);
};

createRoot(document.getElementById("root")).render(<App />);
