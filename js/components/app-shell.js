"use strict";

import { el } from "../utils.js";
import { createBrandMark } from "./public-chrome.js";

const APP_NAV = [
  { label: "Overview", path: "/app/overview", icon: "◫" },
  { label: "Simulation Journal", path: "/app/journal", icon: "✎" },
  { label: "Journal History", path: "/app/history", icon: "☰" },
  { label: "Learning Calendar", path: "/app/calendar", icon: "▦" },
  { label: "Notebook", path: "/app/notebook", icon: "▤" },
  { label: "Settings", path: "/app/settings", icon: "⚙" },
];

/**
 * Wrap dashboard pages in the responsive sidebar + topbar shell.
 */
export function renderAppShell({ currentPath, pageTitle, state, contentNode, onQuickNewEntry }) {
  const sidebar = el("aside", { id: "app-sidebar", className: "app-sidebar", "aria-label": "Dashboard navigation" });
  const backdrop = el("div", { className: "sidebar-backdrop", hidden: true });

  function setDrawerOpen(open) {
    sidebar.classList.toggle("is-open", open);
    backdrop.hidden = !open;
    toggleBtn.setAttribute("aria-expanded", String(open));
  }

  backdrop.addEventListener("click", () => setDrawerOpen(false));

  const closeBtn = el("button", {
    type: "button",
    className: "sidebar-close-btn",
    "aria-label": "Close navigation menu",
    text: "✕",
    onClick: () => setDrawerOpen(false),
  });

  const toggleBtn = el("button", {
    type: "button",
    className: "sidebar-toggle-btn",
    "aria-label": "Open navigation menu",
    "aria-expanded": "false",
    "aria-controls": "app-sidebar",
    text: "☰",
    onClick: () => setDrawerOpen(true),
  });

  const navLinks = APP_NAV.map((item) =>
    el("a", {
      href: `#${item.path}`,
      className: "sidebar-link",
      "aria-current": currentPath === item.path ? "page" : null,
      onClick: () => setDrawerOpen(false),
    },
      el("span", { "aria-hidden": "true", text: item.icon }),
      el("span", { text: item.label })
    )
  );

  sidebar.append(
    el("div", { className: "sidebar-header" },
      el("a", { href: "#/", className: "brand-link" },
        el("span", { className: "brand-mark" }, createBrandMark()),
        el("span", { text: "TradePilot" })
      ),
      closeBtn
    ),
    el("nav", { className: "sidebar-nav", "aria-label": "Dashboard sections" }, navLinks),
    el("div", { className: "sidebar-footer" },
      el("div", { style: "font-size: var(--text-xs); color: var(--text-muted);" },
        el("div", { text: `Learner: ${state.settings.learnerName}` }),
        el("div", { text: "Mode: Local Simulation (DEMO-USD)" })
      ),
      el("a", { href: "#/", className: "btn btn-secondary btn-sm", text: "← Public Website" })
    )
  );

  const topbar = el("header", { className: "app-topbar" },
    el("div", { className: "topbar-left" },
      toggleBtn,
      el("div", { className: "topbar-title-group" },
        el("h1", { className: "topbar-title", text: pageTitle })
      ),
      el("span", { className: "badge badge-demo", text: "DEMO / SIMULATION" })
    ),
    el("div", { className: "topbar-right" },
      onQuickNewEntry
        ? el("button", {
            type: "button",
            className: "btn btn-primary btn-sm",
            text: "+ New Entry",
            onClick: onQuickNewEntry,
          })
        : null
    )
  );

  const storageNotice = state.storageError
    ? el("div", { className: "notice-banner notice-warning", style: "margin-bottom: var(--space-5);", role: "alert" },
        el("span", { text: state.storageError })
      )
    : null;

  const main = el("main", { id: "main-content", className: "app-content", tabindex: "-1" },
    storageNotice,
    contentNode
  );

  return el("div", { className: "app-shell" },
    backdrop,
    sidebar,
    el("div", { className: "app-main-wrap" }, topbar, main)
  );
}
