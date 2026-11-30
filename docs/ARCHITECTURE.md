# TradePilot — Architecture Overview

## Module Structure
- `index.html`: Single-page entry point loading modular CSS and `js/app.js` as an ES module (`type="module"`).
- `css/tokens.css`: Design tokens (4px spacing scale, dark surfaces, teal accent palette, semantic outcome colors, typography, radii, shadows).
- `css/base.css`: Reset, typography defaults, focus-visible accessibility styles, reduced-motion support, skip link.
- `css/layout.css`: Public marketing layout + Dashboard responsive shell (desktop sidebar, mobile slide-over drawer, sticky top bar with DEMO badge).
- `css/components.css`: Reusable UI primitives (buttons, cards, badges, forms, tables, modals, toasts, empty states, pagination, SVG chart container).
- `css/pages.css`: Page-specific layouts for Landing, Features, How It Works, About, FAQ, Contact, Demo Auth, Overview, Journal, History, Calendar, Notebook, and Settings.
- `js/utils.js`: UUID generation, date helpers, currency/number formatting (`DEMO-USD`), safe DOM element helpers (`el`, `clearEl`), debounce.
- `js/demo-data.js`: Fictional beginner-friendly sample `JournalEntry` and `LearningNote` datasets clearly prefixed with `DEMO-`.
- `js/calculations.js`: Pure calculation and validation functions (no DOM or `localStorage` access).
- `js/store.js`: Centralized `localStorage` persistence, validation, CRUD operations, error handling, and demo reset.
- `js/router.js`: Hash-based router (`#/`, `#/features`, `#/how-it-works`, `#/about`, `#/faq`, `#/contact`, `#/auth`, `#/app/overview`, `#/app/journal`, `#/app/history`, `#/app/calendar`, `#/app/notebook`, `#/app/settings`).
- `js/components/`: Shared UI components (`modal.js`, `toast.js`, `charts.js`, `public-chrome.js`, `app-shell.js`, `entry-modal.js`).
- `js/pages/`: Route page renderers for each public and dashboard view.
- `js/app.js`: Application bootstrap, route registration, global state subscription, and accessibility focus management.
- `tests/run-tests.mjs`: Zero-dependency Node.js automated test suite covering validation, ID generation, calculations, empty datasets, and storage behavior.
- `scripts/dev-server.mjs`: Zero-dependency local static HTTP server for running the ES module app cleanly.

## Security & Safe Rendering
- All user-entered strings (notes, instrument labels, scenarios, tags, learner name) are rendered exclusively via `textContent` or `document.createTextNode`—never interpolated into `innerHTML`.
- No `eval()`, `new Function()`, external scripts, or real authentication secrets.
