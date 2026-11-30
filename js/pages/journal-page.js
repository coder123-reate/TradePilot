"use strict";

import { renderAppShell } from "../components/app-shell.js";
import { openEntryDetailModal, openEntryFormModal } from "../components/entry-modal.js";
import { openConfirmModal } from "../components/modal.js";
import { showToast } from "../components/toast.js";
import { store } from "../store.js";
import { clearEl, el, formatDemoCurrency, formatDisplayDate, formatSimPrice, getOutcomeMeta } from "../utils.js";

const uiState = {
  search: "",
  outcome: "all",
};

export function renderJournalPage() {
  const state = store.getState();
  const container = el("div", { className: "stack-lg" });
  const listHost = el("div");

  const searchInput = el("input", {
    id: "journal-search",
    type: "search",
    className: "form-control",
    placeholder: "Search instrument, scenario, or notes…",
    value: uiState.search,
  });

  const outcomeSelect = el("select", { id: "journal-outcome-filter", className: "form-control" },
    el("option", { value: "all", selected: uiState.outcome === "all", text: "All outcomes" }),
    el("option", { value: "positive", selected: uiState.outcome === "positive", text: "Positive (Sim)" }),
    el("option", { value: "negative", selected: uiState.outcome === "negative", text: "Negative (Sim)" }),
    el("option", { value: "neutral", selected: uiState.outcome === "neutral", text: "Break-even (Sim)" })
  );

  function renderEntriesList() {
    clearEl(listHost);
    const allEntries = [...store.getState().journalEntries]
      .sort((a, b) => String(b.date).localeCompare(String(a.date)) || String(b.createdAt).localeCompare(String(a.createdAt)));

    if (allEntries.length === 0) {
      listHost.appendChild(
        el("div", { className: "empty-state" },
          el("h2", { style: "font-size: var(--text-lg); margin: 0;", text: "Your simulation journal is empty" }),
          el("p", { text: "Record a hypothetical market scenario to practice structured journaling and reflection." }),
          el("button", {
            type: "button",
            className: "btn btn-primary",
            text: "+ Add Simulated Entry",
            onClick: () => openEntryFormModal(),
          })
        )
      );
      return;
    }

    const q = uiState.search.trim().toLowerCase();
    const filtered = allEntries.filter((e) => {
      if (uiState.outcome !== "all" && e.outcome !== uiState.outcome) return false;
      if (!q) return true;
      return (
        e.instrumentLabel.toLowerCase().includes(q) ||
        e.scenario.toLowerCase().includes(q) ||
        e.notes.toLowerCase().includes(q)
      );
    });

    if (filtered.length === 0) {
      listHost.appendChild(
        el("div", { className: "empty-state" },
          el("h2", { style: "font-size: var(--text-lg); margin: 0;", text: "No matching entries" }),
          el("p", { text: "No journal entries matched your current search or outcome filter." }),
          el("button", {
            type: "button",
            className: "btn btn-secondary btn-sm",
            text: "Clear Filters",
            onClick: () => {
              uiState.search = "";
              uiState.outcome = "all";
              searchInput.value = "";
              outcomeSelect.value = "all";
              renderEntriesList();
            },
          })
        )
      );
      return;
    }

    const table = el("table", { className: "data-table" },
      el("thead", {},
        el("tr", {},
          el("th", { text: "Date" }),
          el("th", { text: "Instrument" }),
          el("th", { text: "Scenario" }),
          el("th", { text: "Entry / Exit (Sim)" }),
          el("th", { text: "Outcome" }),
          el("th", { text: "Result (DEMO-USD)" }),
          el("th", { text: "Actions" })
        )
      ),
      el("tbody", {},
        filtered.map((entry) => {
          const meta = getOutcomeMeta(entry.outcome);
          return el("tr", {},
            el("td", { text: formatDisplayDate(entry.date) }),
            el("td", { style: "font-weight: 600;", text: entry.instrumentLabel }),
            el("td", { text: entry.scenario }),
            el("td", { className: "tabular-nums", text: `${formatSimPrice(entry.entryValue)} → ${formatSimPrice(entry.exitValue)}` }),
            el("td", {}, el("span", { className: meta.badgeClass, text: `${meta.symbol} ${meta.label}` })),
            el("td", {
              className: "tabular-nums",
              style: `font-weight: 600; color: ${entry.outcome === "positive" ? "var(--positive-fg)" : entry.outcome === "negative" ? "var(--negative-fg)" : "var(--text-secondary)"};`,
              text: formatDemoCurrency(entry.hypotheticalResult, { signed: true }),
            }),
            el("td", {},
              el("div", { className: "table-actions" },
                el("button", {
                  type: "button",
                  className: "btn btn-ghost btn-sm",
                  text: "View",
                  onClick: () => openEntryDetailModal(entry),
                }),
                el("button", {
                  type: "button",
                  className: "btn btn-secondary btn-sm",
                  text: "Edit",
                  onClick: () => openEntryFormModal({ entry }),
                }),
                el("button", {
                  type: "button",
                  className: "btn btn-danger btn-sm",
                  text: "Delete",
                  onClick: () => {
                    openConfirmModal({
                      title: "Delete Simulated Entry?",
                      message: `Delete ${entry.instrumentLabel} (${formatDisplayDate(entry.date)})? This removes it from your local demo journal.`,
                      confirmLabel: "Delete Entry",
                      onConfirm: () => {
                        const res = store.deleteJournalEntry(entry.id);
                        if (res.ok) showToast("Simulated entry deleted.", "success");
                      },
                    });
                  },
                })
              )
            )
          );
        })
      )
    );

    listHost.appendChild(el("div", { className: "table-wrap" }, table));
  }

  searchInput.addEventListener("input", () => {
    uiState.search = searchInput.value;
    renderEntriesList();
  });

  outcomeSelect.addEventListener("change", () => {
    uiState.outcome = outcomeSelect.value;
    renderEntriesList();
  });

  const controlsCard = el("section", { className: "card stack-md" },
    el("div", { className: "toolbar" },
      el("div", {},
        el("h2", { className: "card-title", text: "Hypothetical Scenario Log" }),
        el("p", { className: "card-subtitle", text: "Create, inspect, edit, or delete simulated learning entries. All values are fictional." })
      ),
      el("button", {
        type: "button",
        className: "btn btn-primary",
        text: "+ Add Simulated Entry",
        onClick: () => openEntryFormModal(),
      })
    ),
    el("div", { className: "filter-row" },
      el("div", { className: "form-field" },
        el("label", { className: "form-label", for: "journal-search", text: "Search Journal" }),
        searchInput
      ),
      el("div", { className: "form-field", style: "max-width: 240px;" },
        el("label", { className: "form-label", for: "journal-outcome-filter", text: "Outcome Category" }),
        outcomeSelect
      )
    ),
    listHost
  );

  renderEntriesList();
  container.appendChild(controlsCard);

  return renderAppShell({
    currentPath: "/app/journal",
    pageTitle: "Simulation Journal",
    state,
    onQuickNewEntry: () => openEntryFormModal(),
    contentNode: container,
  });
}
