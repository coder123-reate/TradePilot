# TradePilot — Educational Simulation Trading Journal

TradePilot is a **Level 1 educational, simulation-only prototype** built with **Vanilla HTML5, CSS3, and Modern JavaScript (ES Modules)**.

> **Important:** All figures, instruments (`DEMO-*`), and balances (`$10,000.00 DEMO-USD`) are fictional educational examples stored locally in your browser via `localStorage`. TradePilot has no broker integrations, live market feeds, real-money transactions, or financial advice.

## Running Locally

Because TradePilot uses native ES modules (`<script type="module">`), open it through a local static HTTP server rather than double-clicking `index.html` over `file://`:

```bash
node scripts/dev-server.mjs
```

Then visit `http://127.0.0.1:4173/`.

## Running Automated Tests

Run the zero-dependency Node.js test suite:

```bash
node --test tests/run-tests.mjs
```

## Documentation

- [APP.md](./docs/APP.md) — Product brief, scope, and decisions
- [DATA_MODEL.md](./docs/DATA_MODEL.md) — Entities, validation rules, and documented metric formulas
- [ARCHITECTURE.md](./docs/ARCHITECTURE.md) — Module structure and safe rendering design
- [CHANGELOG.md](./docs/CHANGELOG.md) — Release history
