"use strict";

/**
 * Pure validation & educational simulation calculation functions.
 * Documented in docs/DATA_MODEL.md.
 */

export const VALID_DIRECTIONS = ["Long (Simulated)", "Short (Simulated)"];
export const VALID_MOODS = ["", "Focused", "Calm", "Cautious", "Rushed", "Uncertain"];

/**
 * Convert numeric value to integer cents safely.
 * @param {number} value
 * @returns {number}
 */
export function toCents(value) {
  return Math.round(value * 100);
}

/**
 * Convert integer cents back to 2-decimal number.
 * @param {number} cents
 * @returns {number}
 */
export function fromCents(cents) {
  return Math.round(cents) / 100;
}

/**
 * Check whether a string is a valid calendar YYYY-MM-DD date.
 * @param {string} dateStr
 * @returns {boolean}
 */
export function isValidIsoDate(dateStr) {
  if (typeof dateStr !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return false;
  }
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}

/**
 * Derive outcome category strictly from hypotheticalResult.
 * @param {number} hypotheticalResult
 * @returns {"positive"|"negative"|"neutral"}
 */
export function deriveOutcome(hypotheticalResult) {
  if (hypotheticalResult > 0) return "positive";
  if (hypotheticalResult < 0) return "negative";
  return "neutral";
}

/**
 * Validate and normalize a JournalEntry input payload.
 * @param {Record<string, unknown>} raw
 * @returns {{ valid: boolean, errors: Record<string, string>, value: Record<string, unknown> | null }}
 */
export function validateJournalEntryInput(raw) {
  const errors = {};
  const input = raw && typeof raw === "object" ? raw : {};

  const date = typeof input.date === "string" ? input.date.trim() : "";
  if (!isValidIsoDate(date)) {
    errors.date = "Enter a valid calendar date (YYYY-MM-DD).";
  }

  const instrumentLabel = typeof input.instrumentLabel === "string"
    ? input.instrumentLabel.trim().toUpperCase()
    : "";
  if (instrumentLabel.length < 2 || instrumentLabel.length > 24 || !/^[A-Z0-9._/-]+$/.test(instrumentLabel)) {
    errors.instrumentLabel = "Instrument label must be 2–24 characters (letters, numbers, -, _, /, .).";
  }

  const scenario = typeof input.scenario === "string" ? input.scenario.trim() : "";
  if (scenario.length < 2 || scenario.length > 60) {
    errors.scenario = "Scenario / setup must be between 2 and 60 characters.";
  }

  const direction = typeof input.direction === "string" ? input.direction.trim() : "";
  if (!VALID_DIRECTIONS.includes(direction)) {
    errors.direction = "Choose a valid simulated direction.";
  }

  const entryValue = Number(input.entryValue);
  if (input.entryValue === "" || input.entryValue === null || input.entryValue === undefined || !Number.isFinite(entryValue) || entryValue <= 0 || entryValue > 10000000) {
    errors.entryValue = "Entry value must be a finite number greater than 0 and up to 10,000,000.";
  }

  const exitValue = Number(input.exitValue);
  if (input.exitValue === "" || input.exitValue === null || input.exitValue === undefined || !Number.isFinite(exitValue) || exitValue <= 0 || exitValue > 10000000) {
    errors.exitValue = "Exit value must be a finite number greater than 0 and up to 10,000,000.";
  }

  const rawResult = Number(input.hypotheticalResult);
  if (input.hypotheticalResult === "" || input.hypotheticalResult === null || input.hypotheticalResult === undefined || !Number.isFinite(rawResult) || rawResult < -1000000 || rawResult > 1000000) {
    errors.hypotheticalResult = "Hypothetical result must be a number between -1,000,000 and 1,000,000 DEMO-USD.";
  }

  const mood = typeof input.mood === "string" ? input.mood.trim() : "";
  if (!VALID_MOODS.includes(mood)) {
    errors.mood = "Select a valid mood / focus option.";
  }

  const notes = typeof input.notes === "string" ? input.notes.trim() : "";
  if (notes.length < 3 || notes.length > 2000) {
    errors.notes = "Notes and lessons must be between 3 and 2000 characters.";
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors, value: null };
  }

  const normalizedResult = fromCents(toCents(rawResult));
  return {
    valid: true,
    errors: {},
    value: {
      date,
      instrumentLabel,
      scenario,
      direction,
      entryValue,
      exitValue,
      hypotheticalResult: normalizedResult,
      outcome: deriveOutcome(normalizedResult),
      mood,
      notes,
    },
  };
}

/**
 * Parse comma-separated tags cleanly.
 * @param {string | string[]} rawTags
 * @returns {string[]}
 */
export function normalizeTags(rawTags) {
  const list = Array.isArray(rawTags)
    ? rawTags
    : typeof rawTags === "string"
      ? rawTags.split(",")
      : [];
  const seen = new Set();
  const result = [];
  for (const item of list) {
    const clean = String(item).trim().toLowerCase().slice(0, 24);
    if (clean && !seen.has(clean)) {
      seen.add(clean);
      result.push(clean);
    }
    if (result.length >= 8) break;
  }
  return result;
}

/**
 * Validate and normalize a LearningNote input payload.
 * @param {Record<string, unknown>} raw
 * @returns {{ valid: boolean, errors: Record<string, string>, value: Record<string, unknown> | null }}
 */
export function validateLearningNoteInput(raw) {
  const errors = {};
  const input = raw && typeof raw === "object" ? raw : {};

  const title = typeof input.title === "string" ? input.title.trim() : "";
  if (title.length < 2 || title.length > 100) {
    errors.title = "Note title must be between 2 and 100 characters.";
  }

  const body = typeof input.body === "string" ? input.body.trim() : "";
  if (body.length < 3 || body.length > 4000) {
    errors.body = "Note content must be between 3 and 4000 characters.";
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors, value: null };
  }

  return {
    valid: true,
    errors: {},
    value: {
      title,
      body,
      tags: normalizeTags(input.tags),
    },
  };
}

/**
 * Compute documented educational metrics from journal entries and starting balance.
 * Never returns misleading metrics if source data is invalid.
 * @param {Array<Record<string, unknown>>} entries
 * @param {number} simulatedStartingBalance
 */
export function computeDashboardMetrics(entries, simulatedStartingBalance) {
  if (typeof simulatedStartingBalance !== "number" || !Number.isFinite(simulatedStartingBalance) || simulatedStartingBalance < 0) {
    return {
      valid: false,
      entryCount: 0,
      positiveCount: 0,
      negativeCount: 0,
      neutralCount: 0,
      positiveRatePercent: null,
      netHypotheticalChange: null,
      simulatedCurrentBalance: null,
      balanceChangePercent: null,
    };
  }

  const list = Array.isArray(entries) ? entries : [];
  let sumCents = 0;
  let positiveCount = 0;
  let negativeCount = 0;
  let neutralCount = 0;
  let validCount = 0;

  for (const item of list) {
    if (!item || typeof item.hypotheticalResult !== "number" || !Number.isFinite(item.hypotheticalResult)) {
      return {
        valid: false,
        entryCount: 0,
        positiveCount: 0,
        negativeCount: 0,
        neutralCount: 0,
        positiveRatePercent: null,
        netHypotheticalChange: null,
        simulatedCurrentBalance: null,
        balanceChangePercent: null,
      };
    }
    validCount += 1;
    sumCents += toCents(item.hypotheticalResult);
    if (item.hypotheticalResult > 0) positiveCount += 1;
    else if (item.hypotheticalResult < 0) negativeCount += 1;
    else neutralCount += 1;
  }

  const startingCents = toCents(simulatedStartingBalance);
  const currentCents = startingCents + sumCents;
  const netHypotheticalChange = fromCents(sumCents);
  const simulatedCurrentBalance = fromCents(currentCents);
  const evaluatedCount = positiveCount + negativeCount;
  const positiveRatePercent = evaluatedCount > 0
    ? Math.round((positiveCount / evaluatedCount) * 1000) / 10
    : null;
  const balanceChangePercent = simulatedStartingBalance > 0
    ? Math.round(((netHypotheticalChange / simulatedStartingBalance) * 100) * 100) / 100
    : null;

  return {
    valid: true,
    entryCount: validCount,
    positiveCount,
    negativeCount,
    neutralCount,
    positiveRatePercent,
    netHypotheticalChange,
    simulatedCurrentBalance,
    balanceChangePercent,
  };
}

/**
 * Build chronological cumulative simulated balance series for SVG chart.
 * @param {Array<Record<string, unknown>>} entries
 * @param {number} simulatedStartingBalance
 * @returns {Array<{ label: string, date: string, delta: number, balance: number }>}
 */
export function buildBalanceSeries(entries, simulatedStartingBalance) {
  const start = typeof simulatedStartingBalance === "number" && Number.isFinite(simulatedStartingBalance) && simulatedStartingBalance >= 0
    ? simulatedStartingBalance
    : 0;

  const sorted = [...(Array.isArray(entries) ? entries : [])]
    .filter((e) => e && typeof e.hypotheticalResult === "number" && Number.isFinite(e.hypotheticalResult))
    .sort((a, b) => {
      const dateCmp = String(a.date || "").localeCompare(String(b.date || ""));
      if (dateCmp !== 0) return dateCmp;
      return String(a.createdAt || "").localeCompare(String(b.createdAt || ""));
    });

  let runningCents = toCents(start);
  const points = [
    { label: "Start", date: "Baseline", delta: 0, balance: fromCents(runningCents) },
  ];

  for (const item of sorted) {
    runningCents += toCents(item.hypotheticalResult);
    points.push({
      label: String(item.instrumentLabel || "Entry"),
      date: String(item.date || ""),
      delta: fromCents(toCents(item.hypotheticalResult)),
      balance: fromCents(runningCents),
    });
  }

  return points;
}
