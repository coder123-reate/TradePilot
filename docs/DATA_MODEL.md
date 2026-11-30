# TradePilot — Data Model & Metric Formulas
**Version:** 1.0.0  
**Level:** Level 1 — Prototype (`localStorage`)  
**Currency & Formatting:** `DEMO-USD` (USD-style formatting, e.g., `$10,000.00`, `- $125.50` / `-$125.50`)

---

## 1. Storage Key & Envelope

All Level 1 state is persisted in `localStorage` under a single versioned key:

- **Key:** `tradepilot.v1.state`

```js
{
  schemaVersion: 1,
  settings: {
    learnerName: "Alex Learner",
    simulatedStartingBalance: 10000, // integer/cents-safe float in DEMO-USD
    currencyLabel: "DEMO-USD",
    theme: "dark"
  },
  journalEntries: [ /* JournalEntry[] */ ],
  learningNotes: [ /* LearningNote[] */ ]
}
```

### Storage Safety Rules
- All reads/writes go exclusively through `js/store.js`.
- Corrupt or unparseable JSON is never silently overwritten without preserving a fallback notice; `store.js` catches `SyntaxError`, `SecurityError`, and `QuotaExceededError` and surfaces clear status messages.
- Records are validated before saving. Invalid records are rejected with field-level error messages.
- Destructive actions (deleting an entry, deleting a note, resetting demo data) require explicit user confirmation in an accessible modal dialog.

---

## 2. Entities & Validation Rules

### 2.1 `JournalEntry`
Represents one hypothetical educational simulation scenario recorded by the learner.

```js
{
  id: "uuid-v4-string",
  date: "2026-11-24",              // Required, YYYY-MM-DD
  instrumentLabel: "DEMO-EURUSD",  // Required, 2-24 chars (alphanumeric, -, /, _)
  scenario: "Support Bounce",      // Required, 2-60 chars
  direction: "Long (Simulated)",   // Required: "Long (Simulated)" | "Short (Simulated)"
  entryValue: 1.0850,              // Required, finite number > 0
  exitValue: 1.0910,               // Required, finite number > 0
  hypotheticalResult: 180.00,      // Required, finite number (DEMO-USD), bounded [-1000000, 1000000]
  outcome: "positive",             // Derived: "positive" (>0) | "negative" (<0) | "neutral" (===0)
  mood: "Focused",                 // Optional: "" | "Focused" | "Calm" | "Cautious" | "Rushed" | "Uncertain"
  notes: "Waited for confirmation...", // Required, 3-2000 chars
  createdAt: "2026-11-24T10:15:00.000Z",
  updatedAt: "2026-11-24T10:15:00.000Z"
}
```

**Validation rules:**
- `date`: Non-empty string matching `^\d{4}-\d{2}-\d{2}$` and representing a valid calendar date.
- `instrumentLabel`: Trimmed string, length 2–24, normalized to uppercase.
- `scenario`: Trimmed string, length 2–60.
- `direction`: Must be `"Long (Simulated)"` or `"Short (Simulated)"`.
- `entryValue`: Finite number strictly greater than `0` (`> 0` and `<= 10000000`).
- `exitValue`: Finite number strictly greater than `0` (`> 0` and `<= 10000000`).
- `hypotheticalResult`: Finite number between `-1000000` and `1000000` (rounded to 2 decimal places using cents integer math `Math.round(val * 100) / 100`).
- `outcome`: Automatically derived from `hypotheticalResult` (`> 0` → `"positive"`, `< 0` → `"negative"`, `0` → `"neutral"`). Never trusted directly from raw input.
- `notes`: Trimmed non-empty string, length 3–2000.

### 2.2 `LearningNote`
Represents a study reflection or takeaway in the Notebook module.

```js
{
  id: "uuid-v4-string",
  title: "Patience around simulated levels", // Required, 2-100 chars
  body: "Detailed lesson learned...",         // Required, 3-4000 chars
  tags: ["discipline", "risk-concepts"],      // Optional, array of up to 8 trimmed lowercase tags (1-24 chars each)
  createdAt: "2026-11-24T14:00:00.000Z",
  updatedAt: "2026-11-24T14:00:00.000Z"
}
```

---

## 3. Documented Metric Formulas (Pure Functions in `js/calculations.js`)

All financial-looking numbers are strictly **simulated** (`DEMO-USD`). Integer-cent arithmetic (`Math.round(n * 100)`) is used when summing `hypotheticalResult` values to prevent IEEE-754 floating-point drift (e.g., `0.1 + 0.2 = 0.30000000000000004`).

1. **Entry Count (`entryCount`)**
   - Formula: `validEntries.length`
   - Empty dataset: `0`

2. **Net Hypothetical Change (`netHypotheticalChange`)**
   - Formula: `(sum over validEntries of Math.round(entry.hypotheticalResult * 100)) / 100`
   - Units: `DEMO-USD`
   - Empty dataset: `0`

3. **Simulated Current Balance (`simulatedCurrentBalance`)**
   - Formula: `(Math.round(simulatedStartingBalance * 100) + sumCents) / 100`
   - Units: `DEMO-USD`
   - Empty dataset: equals `simulatedStartingBalance` (default `$10,000.00`)
   - Validation: If `simulatedStartingBalance` is not a finite non-negative number, metrics are marked invalid rather than displaying misleading numbers.

4. **Simulated Balance Change Percent (`balanceChangePercent`)**
   - Formula: `simulatedStartingBalance > 0 ? Math.round(((netHypotheticalChange / simulatedStartingBalance) * 100) * 100) / 100 : null`
   - Units: `%` (or `null` when starting balance is `0`)

5. **Hypothetical Outcome Counts (`positiveCount`, `negativeCount`, `neutralCount`)**
   - `positiveCount`: count of entries with `hypotheticalResult > 0`
   - `negativeCount`: count of entries with `hypotheticalResult < 0`
   - `neutralCount`: count of entries with `hypotheticalResult === 0`
   - Empty dataset: all `0`

6. **Positive Outcome Share (`positiveRatePercent`)**
   - Denominator: `evaluatedCount = positiveCount + negativeCount` (neutral/break-even entries excluded from positive/negative split, or `null` if `evaluatedCount === 0`)
   - Formula: `evaluatedCount > 0 ? Math.round((positiveCount / evaluatedCount) * 1000) / 10 : null`
   - Note: Displayed clearly as **Hypothetical Positive Share (Educational Demo)** and never presented as a prediction of future performance.

7. **Simulated Balance Curve (`buildBalanceSeries`)**
   - Sorts valid entries chronologically by `date` ascending, then `createdAt` ascending.
   - Starts with baseline point `{ label: "Start", balance: simulatedStartingBalance, delta: 0 }`.
   - Each subsequent point accumulates `hypotheticalResult` in cents and records `{ date, instrumentLabel, delta, balance }`.
   - Empty dataset: returns single baseline point `[{ label: "Start", balance: simulatedStartingBalance, delta: 0 }]`.
