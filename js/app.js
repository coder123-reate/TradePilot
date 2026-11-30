"use strict";

import { renderCalendarPage } from "./pages/calendar-page.js";
import { renderHistoryPage } from "./pages/history-page.js";
import { renderJournalPage } from "./pages/journal-page.js";
import { renderNotebookPage } from "./pages/notebook-page.js";
import { renderOverviewPage } from "./pages/overview-page.js";
import {
  renderAboutPage,
  renderAuthPage,
  renderContactPage,
  renderFaqPage,
  renderFeaturesPage,
  renderHowItWorksPage,
  renderLandingPage,
} from "./pages/public-pages.js";
import { renderSettingsPage } from "./pages/settings-page.js";
import { renderPublicLayout } from "./components/public-chrome.js";
import { createRouter } from "./router.js";
import { store } from "./store.js";
import { clearEl, el } from "./utils.js";

const appRoot = document.getElementById("app");
let activeRoute = null;

const routes = [
  { path: "/", title: "TradePilot — Educational Simulation Trading Journal", render: () => renderLandingPage() },
  { path: "/features", title: "Features — TradePilot", render: () => renderFeaturesPage() },
  { path: "/how-it-works", title: "How It Works — TradePilot", render: () => renderHowItWorksPage() },
  { path: "/about", title: "About — TradePilot", render: () => renderAboutPage() },
  { path: "/faq", title: "FAQ — TradePilot", render: () => renderFaqPage() },
  { path: "/contact", title: "Contact (Prototype) — TradePilot", render: () => renderContactPage() },
  { path: "/auth", title: "Demo Sign In — TradePilot", render: (nav) => renderAuthPage(nav) },
  { path: "/app", title: "Overview — TradePilot Demo", redirect: "/app/overview" },
  { path: "/app/overview", title: "Overview Dashboard — TradePilot Demo", render: (nav) => renderOverviewPage(nav) },
  { path: "/app/journal", title: "Simulation Journal — TradePilot Demo", render: () => renderJournalPage() },
  { path: "/app/history", title: "Journal History — TradePilot Demo", render: () => renderHistoryPage() },
  { path: "/app/calendar", title: "Learning Calendar — TradePilot Demo", render: () => renderCalendarPage() },
  { path: "/app/notebook", title: "Notebook — TradePilot Demo", render: () => renderNotebookPage() },
  { path: "/app/settings", title: "Settings — TradePilot Demo", render: () => renderSettingsPage() },
  {
    path: "*",
    title: "Page Not Found — TradePilot",
    render: () =>
      renderPublicLayout(
        "*",
        el("div", { className: "container", style: "padding-block: var(--space-16);" },
          el("div", { className: "empty-state" },
            el("h1", { style: "margin: 0;", text: "Page not found" }),
            el("p", { text: "The route you requested does not exist in this TradePilot prototype." }),
            el("div", { style: "display: flex; gap: var(--space-3); flex-wrap: wrap;" },
              el("a", { href: "#/", className: "btn btn-secondary", text: "Return Home" }),
              el("a", { href: "#/app/overview", className: "btn btn-primary", text: "Open Demo Dashboard" })
            )
          )
        )
      ),
  },
];

const router = createRouter(routes, (match) => {
  if (!match) return;
  if (match.redirect) {
    router.navigate(match.redirect);
    return;
  }
  activeRoute = match;
  renderCurrentRoute();
});

function renderCurrentRoute() {
  if (!appRoot || !activeRoute) return;
  document.title = activeRoute.title;
  const view = activeRoute.render(router.navigate);
  clearEl(appRoot);
  appRoot.appendChild(view);
}

store.subscribe(() => {
  renderCurrentRoute();
});

router.start();
