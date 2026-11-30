"use strict";

import { createDemoState, DEFAULT_STARTING_BALANCE } from "./demo-data.js";
import { validateJournalEntryInput, validateLearningNoteInput } from "./calculations.js";
import { generateId } from "./utils.js";

export const STORAGE_KEY = "tradepilot.v1.state";

/**
 * Create a centralized store. Accepts a custom storage adapter for testing.
 * @param {Storage | null} [storageAdapter]
 */
export function createStore(storageAdapter = typeof window !== "undefined" ? window.localStorage : null) {
  let state = createDemoState();
  let storageError = null;
  const listeners = new Set();

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function notify() {
    const snapshot = getState();
    for (const fn of listeners) {
      fn(snapshot);
    }
  }

  function persist(nextState) {
    if (!storageAdapter) {
      storageError = "Browser localStorage is unavailable; changes exist only in this session.";
      return false;
    }
    try {
      storageAdapter.setItem(STORAGE_KEY, JSON.stringify(nextState));
      storageError = null;
      return true;
    } catch (err) {
      storageError = err?.name === "QuotaExceededError"
        ? "Browser storage quota reached. Your previous saved data remains untouched."
        : "Unable to save changes to browser storage. Your in-memory view is preserved.";
      return false;
    }
  }

  function isValidStoredState(parsed) {
    return (
      parsed &&
      typeof parsed === "object" &&
      parsed.schemaVersion === 1 &&
      parsed.settings &&
      typeof parsed.settings === "object" &&
      Array.isArray(parsed.journalEntries) &&
      Array.isArray(parsed.learningNotes)
    );
  }

  function init() {
    if (!storageAdapter) {
      state = createDemoState();
      storageError = "Browser localStorage is unavailable; running with temporary demo data.";
      return;
    }
    try {
      const raw = storageAdapter.getItem(STORAGE_KEY);
      if (!raw) {
        state = createDemoState();
        persist(state);
        return;
      }
      const parsed = JSON.parse(raw);
      if (!isValidStoredState(parsed)) {
        // Keep existing raw data untouched unless user explicitly resets, and inform user.
        state = createDemoState();
        storageError = "Saved demo data had an unexpected format; loaded safe sample defaults in memory. Use Settings → Reset Demo Data to reinitialize storage.";
        return;
      }
      state = parsed;
      storageError = null;
    } catch {
      state = createDemoState();
      storageError = "Could not read saved browser storage; loaded safe sample defaults without overwriting storage.";
    }
  }

  function getState() {
    return {
      ...clone(state),
      storageError,
    };
  }

  function subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  }

  function addJournalEntry(rawInput) {
    const check = validateJournalEntryInput(rawInput);
    if (!check.valid) {
      return { ok: false, errors: check.errors };
    }
    const now = new Date().toISOString();
    const entry = {
      id: generateId(),
      ...check.value,
      createdAt: now,
      updatedAt: now,
    };
    const nextState = clone(state);
    nextState.journalEntries.unshift(entry);
    const saved = persist(nextState);
    if (!saved && storageError?.includes("quota")) {
      return { ok: false, errors: { _form: storageError } };
    }
    state = nextState;
    notify();
    return { ok: true, entry: clone(entry), persisted: saved };
  }

  function updateJournalEntry(id, rawInput) {
    const index = state.journalEntries.findIndex((e) => e.id === id);
    if (index === -1) {
      return { ok: false, errors: { _form: "Journal entry could not be found." } };
    }
    const check = validateJournalEntryInput(rawInput);
    if (!check.valid) {
      return { ok: false, errors: check.errors };
    }
    const nextState = clone(state);
    const existing = nextState.journalEntries[index];
    nextState.journalEntries[index] = {
      ...existing,
      ...check.value,
      updatedAt: new Date().toISOString(),
    };
    const saved = persist(nextState);
    if (!saved && storageError?.includes("quota")) {
      return { ok: false, errors: { _form: storageError } };
    }
    state = nextState;
    notify();
    return { ok: true, entry: clone(nextState.journalEntries[index]), persisted: saved };
  }

  function deleteJournalEntry(id) {
    const exists = state.journalEntries.some((e) => e.id === id);
    if (!exists) {
      return { ok: false, error: "Journal entry not found." };
    }
    const nextState = clone(state);
    nextState.journalEntries = nextState.journalEntries.filter((e) => e.id !== id);
    const saved = persist(nextState);
    state = nextState;
    notify();
    return { ok: true, persisted: saved };
  }

  function addLearningNote(rawInput) {
    const check = validateLearningNoteInput(rawInput);
    if (!check.valid) {
      return { ok: false, errors: check.errors };
    }
    const now = new Date().toISOString();
    const note = {
      id: generateId(),
      ...check.value,
      createdAt: now,
      updatedAt: now,
    };
    const nextState = clone(state);
    nextState.learningNotes.unshift(note);
    const saved = persist(nextState);
    if (!saved && storageError?.includes("quota")) {
      return { ok: false, errors: { _form: storageError } };
    }
    state = nextState;
    notify();
    return { ok: true, note: clone(note), persisted: saved };
  }

  function updateLearningNote(id, rawInput) {
    const index = state.learningNotes.findIndex((n) => n.id === id);
    if (index === -1) {
      return { ok: false, errors: { _form: "Learning note could not be found." } };
    }
    const check = validateLearningNoteInput(rawInput);
    if (!check.valid) {
      return { ok: false, errors: check.errors };
    }
    const nextState = clone(state);
    nextState.learningNotes[index] = {
      ...nextState.learningNotes[index],
      ...check.value,
      updatedAt: new Date().toISOString(),
    };
    const saved = persist(nextState);
    if (!saved && storageError?.includes("quota")) {
      return { ok: false, errors: { _form: storageError } };
    }
    state = nextState;
    notify();
    return { ok: true, note: clone(nextState.learningNotes[index]), persisted: saved };
  }

  function deleteLearningNote(id) {
    const exists = state.learningNotes.some((n) => n.id === id);
    if (!exists) {
      return { ok: false, error: "Learning note not found." };
    }
    const nextState = clone(state);
    nextState.learningNotes = nextState.learningNotes.filter((n) => n.id !== id);
    const saved = persist(nextState);
    state = nextState;
    notify();
    return { ok: true, persisted: saved };
  }

  function updateSettings(partial) {
    const nextState = clone(state);
    if (typeof partial.learnerName === "string") {
      const cleanName = partial.learnerName.trim().slice(0, 40);
      if (cleanName.length >= 2) {
        nextState.settings.learnerName = cleanName;
      } else {
        return { ok: false, error: "Display name must be 2–40 characters." };
      }
    }
    if (partial.simulatedStartingBalance !== undefined) {
      const bal = Number(partial.simulatedStartingBalance);
      if (!Number.isFinite(bal) || bal < 0 || bal > 10000000) {
        return { ok: false, error: "Simulated starting balance must be between 0 and 10,000,000 DEMO-USD." };
      }
      nextState.settings.simulatedStartingBalance = Math.round(bal * 100) / 100;
    } else if (typeof nextState.settings.simulatedStartingBalance !== "number") {
      nextState.settings.simulatedStartingBalance = DEFAULT_STARTING_BALANCE;
    }
    const saved = persist(nextState);
    state = nextState;
    notify();
    return { ok: true, persisted: saved };
  }

  function resetDemoData() {
    const fresh = createDemoState();
    const saved = persist(fresh);
    state = fresh;
    notify();
    return { ok: true, persisted: saved };
  }

  init();

  return {
    getState,
    subscribe,
    addJournalEntry,
    updateJournalEntry,
    deleteJournalEntry,
    addLearningNote,
    updateLearningNote,
    deleteLearningNote,
    updateSettings,
    resetDemoData,
  };
}

export const store = createStore();
