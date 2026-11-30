# TradePilot
- Version: 1.0.0
- Level: Level 1 — Prototype (`localStorage`, fictional sample data only)
- Updated: 2026-11-30
- Working style: Pair mode
- Technology: Vanilla HTML5, CSS3, Modern JavaScript (ES Modules)

## Product vision
TradePilot is an original, educational, simulation-only trading journal and analytics web application. It combines a clear public informational website with an interactive dark-themed dashboard prototype where beginners can record, review, and reflect on hypothetical market scenarios using fictional sample data and simulated balances (`DEMO-USD`).

All metrics, balances, and calculations are strictly educational demonstrations—never financial advice, live market feeds, broker integrations, or predictions of real-world outcomes.

## Audience and use cases
- **Intended audience:** Beginners who want to learn structured trading-journal habits and risk reflection through educational simulations.
- **Primary use cases:**
  - Explore how a modern trading journal works using safe, fictional sample records.
  - Record hypothetical scenarios (instrument label, setup, entry/exit values, simulated result, mood/focus, and lessons learned).
  - Review simulated balance progress, filter/search journal history, inspect activity by date on the Learning Calendar, and keep structured study notes in the Notebook.

## Main user journey
1. Visitor opens the public **Landing Page**, explores features, 3-step workflow, benefits, FAQ, About, prototype Contact form, or Demo Sign In / Create Account.
2. Visitor clicks any primary CTA (e.g., **Explore Demo Dashboard**) to enter the interactive **Dashboard** (with a persistent **DEMO / SIMULATION** banner).
3. On **Overview**, the learner views simulated starting balance (`$10,000.00 DEMO-USD`), simulated current balance, entry count, hypothetical positive/negative outcome counts, educational balance curve, and recent entries.
4. On **Simulation Journal**, the learner creates a new hypothetical journal entry (with strict validation), views details, edits an entry, or deletes an entry with confirmation.
5. On **Journal History**, the learner sorts by date, filters by scenario or outcome category, searches notes, and browses paginated entries.
6. On **Learning Calendar**, the learner inspects daily journal activity across months and clicks any active date to view that day's entries.
7. On **Notebook**, the learner creates, edits, searches, tags, and deletes learning notes with confirmation.
8. On **Settings**, the learner reads the simulation disclaimer, optionally toggles demo preferences, and can reset demo data back to the initial fictional sample dataset with confirmation.

## Public website pages
- **Home / Landing Page (`#/`)**: Brand header, hero headline + CTA, original interactive-style UI preview mockup, feature overview, 3-step how-it-works, beginner benefits, FAQ accordion, and footer.
- **Features (`#/features`)**: Educational feature breakdown of the Simulation Journal, History, Learning Calendar, Notebook, and Demo Metrics.
- **How It Works (`#/how-it-works`)**: Beginner 3-step learning loop (Simulate → Record → Reflect).
- **About (`#/about`)**: Mission, educational simulation boundaries, and transparency notes.
- **FAQ (`#/faq`)**: Interactive accordion answering common beginner and simulation questions.
- **Contact (`#/contact`)**: Prototype feedback form with validation and explicit "Prototype only — no message is sent" notice.
- **Sign In / Create Account (`#/auth`)**: Demo-only entry screen (no real authentication, passwords, or backend accounts) that lets learners enter the demo workspace with a chosen display name or default learner profile.

## Dashboard modules
- **Overview (`#/app/overview`)**: KPI cards (Simulated Starting Balance, Simulated Current Balance, Total Journal Entries, Hypothetical Outcomes), SVG educational equity curve chart, and recent journal entries.
- **Simulation Journal (`#/app/journal`)**: Full CRUD workflow for hypothetical entries (Add, View Detail Modal, Edit, Delete with confirmation, quick search/filter).
- **Journal History (`#/app/history`)**: Date sorting (newest/oldest), scenario & outcome filters, text search across notes/instruments, pagination, and clear empty/no-results states.
- **Learning Calendar (`#/app/calendar`)**: Monthly calendar grid with activity indicators, keyboard-navigable date cells, month navigation, and selected-date entry panel.
- **Notebook (`#/app/notebook`)**: Create, edit, tag, search, filter by tag, and delete learning notes with confirmation.
- **Settings (`#/app/settings`)**: Simulation disclaimer, learner profile display label, Demo Data Reset with confirmation modal, and app metadata.

## Data entities
See [DATA_MODEL.md](./DATA_MODEL.md) for full schemas, validation rules, and edge-case specifications.
- `JournalEntry`
- `LearningNote`
- `AppState` (settings + collections in `localStorage` under `tradepilot.v1.state`)

## Metric formulas
See [DATA_MODEL.md](./DATA_MODEL.md) for documented formulas, units, and rounding rules (`DEMO-USD`).

## Features
| Feature | Status | Version |
|---|---|---|
| Public website (Landing, Features, How It Works, About, FAQ, Contact, Demo Auth) | Approved (Gate 1) | v1.0 |
| App shell (Dark teal theme, responsive sidebar/drawer, DEMO banner, hash router) | Approved (Gate 1) | v1.0 |
| Demo data store (`localStorage`, validation, safe IDs, reset with confirmation) | Approved (Gate 1) | v1.0 |
| Overview dashboard (KPI cards, recent entries, educational SVG curve) | Approved (Gate 1) | v1.0 |
| Simulation journal (Add, view, edit, delete with confirmation, validation) | Approved (Gate 1) | v1.0 |
| Journal history (Sort, scenario/outcome filter, search, pagination, empty states) | Approved (Gate 1) | v1.0 |
| Learning calendar (Monthly activity grid, keyboard controls, date entry panel) | Approved (Gate 1) | v1.0 |
| Notebook (Notes CRUD, tags, search, delete confirmation) | Approved (Gate 1) | v1.0 |
| Settings (Simulation info/disclaimer, reset demo data with confirmation) | Approved (Gate 1) | v1.0 |
| Portfolio simulator | Backlog | v1.1 |
| Expanded Analytics & Reports | Backlog | v1.1 |
| Educational Concepts Calculator | Backlog | v1.1 |
| Strategy Review / Backtesting Journal | Backlog | v1.1 |

## Decisions
| Date | Decision | Reason |
|---|---|---|
| 2026-11-30 | Approved V1 minimal scope (Public site + Overview, Journal, History, Calendar, Notebook, Settings) | Gate 1 approval by user |
| 2026-11-30 | English language, `DEMO-USD` (`$10,000.00`), Dark theme + teal accent, Pair mode | Gate 1 user preferences |
| 2026-11-30 | Dedicated Git repo initialized in `Journal-website/` | Gate 1 user confirmation |
| 2026-11-30 | Hash-based SPA routing (`#/`, `#/app/overview`, etc.) | Works cleanly on any static HTTP server without server-side rewrite rules |

## Backlog
- Portfolio simulator (multiple named fictional portfolios)
- Expanded Analytics & Reports (scenario breakdown charts, date range filters)
- Educational Concepts Calculator (risk-reward & position-sizing concept formulas)
- Strategy Review / Backtesting Journal (manual hypothetical historical records)
- Optional light theme toggle
- Level 2 storage & export/import (IndexedDB + validated JSON/CSV export) — requires Gate 6 approval

## Known limitations
- Level 1 prototype stores data only in the current browser's `localStorage`; clearing browser site data removes local edits unless reset or recreated.
- Uses ES modules (`<script type="module">`), so it must be served over a local HTTP server (not opened via `file://`).
- No real authentication, backend sync, or live market data by design.

## Feedback and open questions
- Gate 1 approved on 2026-11-30. Ready for Version 1 build and Gate 3 demo review.
