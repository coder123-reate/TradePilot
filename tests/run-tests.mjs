import test from "node:test";
import assert from "node:assert/strict";
import {
  buildBalanceSeries,
  computeDashboardMetrics,
  deriveOutcome,
  validateJournalEntryInput,
  validateLearningNoteInput,
} from "../js/calculations.js";
import { createStore, STORAGE_KEY } from "../js/store.js";
import { formatDemoCurrency, generateId } from "../js/utils.js";

function createMemoryStorage(initial = {}) {
  const map = new Map(Object.entries(initial));
  return {
    getItem(key) {
      return map.has(key) ? map.get(key) : null;
    },
    setItem(key, value) {
      map.set(key, String(value));
    },
    removeItem(key) {
      map.delete(key);
    },
  };
}

test("generateId produces unique UUID v4 strings", () => {
  const ids = new Set();
  for (let i = 0; i < 50; i += 1) {
    const id = generateId();
    assert.match(id, /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i);
    ids.add(id);
  }
  assert.equal(ids.size, 50);
});

test("validateJournalEntryInput accepts valid payload and normalizes fields", () => {
  const res = validateJournalEntryInput({
    date: "2026-11-28",
    instrumentLabel: " demo-eurusd ",
    scenario: "Support Bounce",
    direction: "Long (Simulated)",
    entryValue: "1.0850",
    exitValue: "1.0910",
    hypotheticalResult: "125.555",
    mood: "Focused",
    notes: "Followed the practice checklist cleanly.",
  });
  assert.equal(res.valid, true);
  assert.equal(res.value.instrumentLabel, "DEMO-EURUSD");
  assert.equal(res.value.hypotheticalResult, 125.56);
  assert.equal(res.value.outcome, "positive");
});

test("validateJournalEntryInput rejects empty, invalid dates, zero prices, and huge numbers", () => {
  const res = validateJournalEntryInput({
    date: "2026-02-30",
    instrumentLabel: "x",
    scenario: "",
    direction: "Invalid",
    entryValue: 0,
    exitValue: -5,
    hypotheticalResult: 50000000,
    mood: "Unknown",
    notes: "hi",
  });
  assert.equal(res.valid, false);
  assert.ok(res.errors.date);
  assert.ok(res.errors.instrumentLabel);
  assert.ok(res.errors.scenario);
  assert.ok(res.errors.direction);
  assert.ok(res.errors.entryValue);
  assert.ok(res.errors.exitValue);
  assert.ok(res.errors.hypotheticalResult);
  assert.ok(res.errors.mood);
  assert.ok(res.errors.notes);
});

test("validateLearningNoteInput validates title, body, and normalizes tags", () => {
  const bad = validateLearningNoteInput({ title: "A", body: "x" });
  assert.equal(bad.valid, false);
  assert.ok(bad.errors.title);
  assert.ok(bad.errors.body);

  const good = validateLearningNoteInput({
    title: "Risk Reminder",
    body: "Keep simulated size consistent.",
    tags: "Discipline, discipline, Mindset , ",
  });
  assert.equal(good.valid, true);
  assert.deepEqual(good.value.tags, ["discipline", "mindset"]);
});

test("computeDashboardMetrics handles floating-point precision, empty sets, and invalid data", () => {
  const empty = computeDashboardMetrics([], 10000);
  assert.equal(empty.valid, true);
  assert.equal(empty.entryCount, 0);
  assert.equal(empty.simulatedCurrentBalance, 10000);
  assert.equal(empty.positiveRatePercent, null);

  const precision = computeDashboardMetrics(
    [
      { hypotheticalResult: 0.1 },
      { hypotheticalResult: 0.2 },
      { hypotheticalResult: -0.05 },
      { hypotheticalResult: 0 },
    ],
    10000
  );
  assert.equal(precision.valid, true);
  assert.equal(precision.netHypotheticalChange, 0.25);
  assert.equal(precision.simulatedCurrentBalance, 10000.25);
  assert.equal(precision.positiveCount, 2);
  assert.equal(precision.negativeCount, 1);
  assert.equal(precision.neutralCount, 1);
  assert.equal(precision.positiveRatePercent, 66.7);

  const invalid = computeDashboardMetrics([{ hypotheticalResult: Number.NaN }], 10000);
  assert.equal(invalid.valid, false);
  assert.equal(invalid.simulatedCurrentBalance, null);
});

test("buildBalanceSeries orders chronologically and includes baseline", () => {
  const series = buildBalanceSeries(
    [
      { date: "2026-11-10", instrumentLabel: "DEMO-B", hypotheticalResult: -50, createdAt: "2026-11-10T10:00:00Z" },
      { date: "2026-11-02", instrumentLabel: "DEMO-A", hypotheticalResult: 120, createdAt: "2026-11-02T10:00:00Z" },
    ],
    10000
  );
  assert.equal(series.length, 3);
  assert.equal(series[0].balance, 10000);
  assert.equal(series[1].label, "DEMO-A");
  assert.equal(series[1].balance, 10120);
  assert.equal(series[2].label, "DEMO-B");
  assert.equal(series[2].balance, 10070);
});

test("store CRUD operations persist to storage, handle corrupt JSON safely, and reset cleanly", () => {
  const storage = createMemoryStorage();
  const s = createStore(storage);
  const initialCount = s.getState().journalEntries.length;
  assert.ok(initialCount > 0);

  const added = s.addJournalEntry({
    date: "2026-11-29",
    instrumentLabel: "DEMO-NVDA",
    scenario: "Flag Breakout",
    direction: "Long (Simulated)",
    entryValue: 140,
    exitValue: 145,
    hypotheticalResult: 150,
    mood: "Focused",
    notes: "Simulated test entry for automated persistence test.",
  });
  assert.equal(added.ok, true);
  assert.equal(s.getState().journalEntries.length, initialCount + 1);

  // Re-instantiate store from same storage to confirm persistence
  const s2 = createStore(storage);
  assert.equal(s2.getState().journalEntries.length, initialCount + 1);

  const updated = s2.updateJournalEntry(added.entry.id, {
    date: "2026-11-29",
    instrumentLabel: "DEMO-NVDA",
    scenario: "Flag Breakout",
    direction: "Long (Simulated)",
    entryValue: 140,
    exitValue: 138,
    hypotheticalResult: -60,
    mood: "Cautious",
    notes: "Updated simulated exit for test verification.",
  });
  assert.equal(updated.ok, true);
  assert.equal(updated.entry.outcome, "negative");

  const deleted = s2.deleteJournalEntry(added.entry.id);
  assert.equal(deleted.ok, true);
  assert.equal(s2.getState().journalEntries.length, initialCount);

  // Corrupt storage protection: does not overwrite raw storage automatically
  const corruptStorage = createMemoryStorage({ [STORAGE_KEY]: "{bad json" });
  const sCorrupt = createStore(corruptStorage);
  assert.ok(sCorrupt.getState().storageError);
  assert.equal(corruptStorage.getItem(STORAGE_KEY), "{bad json");

  // Reset replaces storage cleanly
  sCorrupt.resetDemoData();
  assert.equal(sCorrupt.getState().storageError, null);
  assert.notEqual(corruptStorage.getItem(STORAGE_KEY), "{bad json");
});

test("deriveOutcome and formatDemoCurrency handle negative, zero, and positive values", () => {
  assert.equal(deriveOutcome(10), "positive");
  assert.equal(deriveOutcome(-10), "negative");
  assert.equal(deriveOutcome(0), "neutral");
  assert.equal(formatDemoCurrency(10000), "$10,000.00");
  assert.equal(formatDemoCurrency(150.5, { signed: true }), "+$150.50");
  assert.equal(formatDemoCurrency(-45.2, { signed: true }), "-$45.20");
});
