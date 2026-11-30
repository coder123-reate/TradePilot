"use strict";

import { el } from "../utils.js";

/**
 * Display a temporary accessible toast notification.
 * @param {string} message
 * @param {"info"|"success"|"error"} [variant]
 */
export function showToast(message, variant = "info") {
  const region = document.getElementById("toast-region");
  if (!region) return;

  const toast = el("div", {
    className: `toast ${variant === "success" ? "toast-success" : variant === "error" ? "toast-error" : ""}`,
    role: "status",
  },
    el("span", { text: message }),
    el("button", {
      type: "button",
      className: "btn btn-ghost btn-sm",
      "aria-label": "Dismiss notification",
      text: "×",
      onClick: () => toast.remove(),
    })
  );

  region.appendChild(toast);
  window.setTimeout(() => {
    if (toast.isConnected) toast.remove();
  }, 4200);
}
