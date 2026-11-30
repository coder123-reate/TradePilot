"use strict";

/**
 * Generate a stable UUID v4 with fallback when crypto.randomUUID is unavailable.
 * @returns {string}
 */
export function generateId() {
  if (typeof globalThis.crypto?.randomUUID === "function") {
    return globalThis.crypto.randomUUID();
  }
  const bytes = new Uint8Array(16);
  if (typeof globalThis.crypto?.getRandomValues === "function") {
    globalThis.crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < 16; i += 1) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0"));
  return `${hex.slice(0, 4).join("")}-${hex.slice(4, 6).join("")}-${hex.slice(6, 8).join("")}-${hex.slice(8, 10).join("")}-${hex.slice(10, 16).join("")}`;
}

/**
 * Format a numeric amount in fictional DEMO-USD currency.
 * @param {number} amount
 * @param {{ signed?: boolean, includeLabel?: boolean }} [options]
 * @returns {string}
 */
export function formatDemoCurrency(amount, options = {}) {
  const { signed = false, includeLabel = false } = options;
  if (typeof amount !== "number" || !Number.isFinite(amount)) {
    return "—";
  }
  const abs = Math.abs(amount);
  const formatted = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(abs);

  let prefix = "";
  if (amount < 0) {
    prefix = "-";
  } else if (signed && amount > 0) {
    prefix = "+";
  }

  return includeLabel ? `${prefix}${formatted} DEMO-USD` : `${prefix}${formatted}`;
}

/**
 * Format a simulated entry/exit value cleanly without currency symbol.
 * @param {number} value
 * @returns {string}
 */
export function formatSimPrice(value) {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return "—";
  }
  if (value >= 100) {
    return value.toFixed(2);
  }
  return value.toFixed(4);
}

/**
 * Format YYYY-MM-DD as readable short date (e.g., Nov 24, 2026).
 * @param {string} dateStr
 * @returns {string}
 */
export function formatDisplayDate(dateStr) {
  if (typeof dateStr !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return String(dateStr || "—");
  }
  const [y, m, d] = dateStr.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

/**
 * Return today's date as YYYY-MM-DD in local time.
 * @returns {string}
 */
export function todayIsoDate() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/**
 * Remove all child nodes safely.
 * @param {HTMLElement} node
 */
export function clearEl(node) {
  while (node.firstChild) {
    node.removeChild(node.firstChild);
  }
}

/**
 * Safe DOM element builder — never uses innerHTML for user content.
 * @param {string} tag
 * @param {Record<string, unknown>} [props]
 * @param {...(Node|string|null|undefined|false)} children
 * @returns {HTMLElement}
 */
export function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  if (props && typeof props === "object") {
    for (const [key, val] of Object.entries(props)) {
      if (val === undefined || val === null || val === false) {
        continue;
      }
      if (key === "className") {
        node.className = String(val);
      } else if (key === "text") {
        node.textContent = String(val);
      } else if (key === "dataset" && typeof val === "object") {
        for (const [dKey, dVal] of Object.entries(val)) {
          if (dVal !== undefined && dVal !== null) {
            node.dataset[dKey] = String(dVal);
          }
        }
      } else if (key.startsWith("on") && typeof val === "function") {
        node.addEventListener(key.slice(2).toLowerCase(), val);
      } else if (key in node && key !== "list" && key !== "form") {
        node[key] = val;
      } else {
        node.setAttribute(key, val === true ? "" : String(val));
      }
    }
  }

  for (const child of children.flat()) {
    if (child === null || child === undefined || child === false) {
      continue;
    }
    if (child instanceof Node) {
      node.appendChild(child);
    } else {
      node.appendChild(document.createTextNode(String(child)));
    }
  }
  return node;
}

/**
 * Outcome metadata ensuring color is never used alone.
 * @param {"positive"|"negative"|"neutral"} outcome
 * @returns {{ label: string, badgeClass: string, symbol: string }}
 */
export function getOutcomeMeta(outcome) {
  if (outcome === "positive") {
    return { label: "Positive (Sim)", badgeClass: "badge badge-positive", symbol: "▲" };
  }
  if (outcome === "negative") {
    return { label: "Negative (Sim)", badgeClass: "badge badge-negative", symbol: "▼" };
  }
  return { label: "Break-even (Sim)", badgeClass: "badge badge-neutral", symbol: "•" };
}
