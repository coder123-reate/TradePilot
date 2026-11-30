"use strict";

import { renderAppShell } from "../components/app-shell.js";
import { openEntryDetailModal, openEntryFormModal } from "../components/entry-modal.js";
import { store } from "../store.js";
import { clearEl, el, formatDemoCurrency, formatDisplayDate, getOutcomeMeta } from "../utils.js";

const PAGE_SIZE = 5;

const historyFilters = {
  search: "",
  scenario: "all",
  outcome: "all",
  sort: "newest",
  page: 1,
};

export function renderHistoryPage() {
  const state = store.getState();
  const entries = state.journalEntries;

  const scenarioOptions = Array.from(new Set(entries.map((e) => e.scenario))).sort();
  if (historyFilters.scenario !== "all" && !scenarioOptions.includes(historyFilters.scenario)) {
    historyFilters.scenario = "all";
  }

  const searchInput = el("input", {
    id: "history-search",
    type: "search",
    className: "form-control",
    placeholder: "Search notes, instrument, or mood…",
    value: historyFilters.search,
  });

  const scenarioSelect = el("select", { id: "history-scenario", className: "form-control" },
    el("option", { value: "all", selected: historyFilters.scenario === "all", text: "All scenarios" }),
    scenarioOptions.map((sc) =>
      el("option", { value: sc, selected: historyFilters.scenario === sc, text: sc })
    )
  );

  const outcomeSelect = el("select", { id: "history-outcome", className: "form-control" },
    el("option", { value: "all", selected: historyFilters.outcome === "all", text: "All outcomes" }),
    el("option", { value: "positive", selected: historyFilters.outcome === "positive", text: "Positive (Sim)" }),
    el("option", { value: "negative", selected: historyFilters.outcome === "negative", text: "Negative (Sim)" }),
    el("option", { value: "neutral", selected: historyFilters.outcome === "neutral", text: "Break-even (Sim)" })
  );

  const sortSelect = el("select", { id: "history-sort", className: "form-control" },
    el("option", { value: "newest", selected: historyFilters.sort === "newest", text: "Newest date first" }),
    el("option", { value: "oldest", selected: historyFilters.sort === "oldest", text: "Oldest date first" })
  );

  const resultsHost = el("div");

  function renderResults() {
    clearEl(resultsHost);
    const all = store.getState().journalEntries;

    if (all.length === 0) {
      resultsHost.appendChild(
        el("div", { className: "empty-state" },
          el("h2", { style: "font-size: var(--text-lg); margin: 0;", text: "No history records yet" }),
          el("p", { text: "Add your first simulated entry in the journal to review historical filters and outcomes." }),
          el("button", {
            type: "button",
            className: "btn btn-primary btn-sm",
            text: "+ Add Simulated Entry",
            onClick: () => openEntryFormModal(),
          })
        )
      );
      return;
    }

    const q = historyFilters.search.trim().toLowerCase();
    const filtered = all.filter((e) => {
      if (historyFilters.scenario !== "all" && e.scenario !== historyFilters.scenario) return false;
      if (historyFilters.outcome !== "all" && e.outcome !== historyFilters.outcome) return false;
      if (!q) return true;
      return (
        e.notes.toLowerCase().includes(q) ||
        e.instrumentLabel.toLowerCase().includes(q) ||
        e.scenario.toLowerCase().includes(q) ||
        (e.mood && e.mood.toLowerCase().includes(q))
      );
    });

    filtered.sort((a, b) => {
      const cmp = String(a.date).localeCompare(String(b.date)) || String(a.createdAt).localeCompare(String(b.createdAt));
      return historyFilters.sort === "oldest" ? cmp : -cmp;
    });

    if (filtered.length === 0) {
      resultsHost.appendChild(
        el("div", { className: "empty-state" },
          el("h2", { style: "font-size: var(--text-lg); margin: 0;", text: "No matching history entries" }),
          el("p", { text: "Try clearing one or more filters or changing your search phrase." }),
          el("button", {
            type: "button",
            className: "btn btn-secondary btn-sm",
            text: "Clear All Filters",
            onClick: () => {
              historyFilters.search = "";
              historyFilters.scenario = "all";
              historyFilters.outcome = "all";
              historyFilters.page = 1;
              searchInput.value = "";
              scenarioSelect.value = "all";
              outcomeSelect.value = "all";
              renderResults();
            },
          })
        )
      );
      return;
    }

    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    if (historyFilters.page > totalPages) historyFilters.page = totalPages;
    const startIdx = (historyFilters.page - 1) * PAGE_SIZE;
    const pageItems = filtered.slice(startIdx, startIdx + PAGE_SIZE);

    const table = el("table", { className: "data-table" },
      el("thead", {},
        el("tr", {},
          el("th", { text: "Date" }),
          el("th", { text: "Instrument" }),
          el("th", { text: "Scenario" }),
          el("th", { text: "Outcome" }),
          el("th", { text: "Sim Result" }),
          el("th", { text: "Notes Preview" }),
          el("th", { text: "Details" })
        )
      ),
      el("tbody", {},
        pageItems.map((entry) => {
          const meta = getOutcomeMeta(entry.outcome);
          const snippet = entry.notes.length > 68 ? `${entry.notes.slice(0, 68)}…` : entry.notes;
          return el("tr", {},
            el("td", { text: formatDisplayDate(entry.date) }),
            el("td", { style: "font-weight: 600;", text: entry.instrumentLabel }),
            el("td", { text: entry.scenario }),
            el("td", {}, el("span", { className: meta.badgeClass, text: `${meta.symbol} ${meta.label}` })),
            el("td", {
              className: "tabular-nums",
              style: `font-weight: 600; color: ${entry.outcome === "positive" ? "var(--positive-fg)" : entry.outcome === "negative" ? "var(--negative-fg)" : "var(--text-secondary)"};`,
              text: formatDemoCurrency(entry.hypotheticalResult, { signed: true }),
            }),
            el("td", { style: "color: var(--text-muted); max-width: 280px;", text: snippet }),
            el("td", {},
              el("button", {
                type: "button",
                className: "btn btn-secondary btn-sm",
                text: "Inspect",
                onClick: () => openEntryDetailModal(entry),
              })
            )
          );
        })
      )
    );

    const pagination = el("div", { className: "pagination" },
      el("span", { text: `Showing ${startIdx + 1}–${startIdx + pageItems.length} of ${filtered.length} simulated entries (Page ${historyFilters.page} of ${totalPages})` }),
      el("div", { className: "pagination-controls" },
        el("button", {
          type: "button",
          className: "btn btn-secondary btn-sm",
          disabled: historyFilters.page <= 1,
          text: "← Previous",
          onClick: () => {
            historyFilters.page -= 1;
            renderResults();
          },
        }),
        el("button", {
          type: "button",
          className: "btn btn-secondary btn-sm",
          disabled: historyFilters.page >= totalPages,
          text: "Next →",
          onClick: () => {
            historyFilters.page += 1;
            renderResults();
          },
        })
      )
    );

    resultsHost.append(el("div", { className: "table-wrap" }, table), pagination);
  }

  searchInput.addEventListener("input", () => {
    historyFilters.search = searchInput.value;
    historyFilters.page = 1;
    renderResults();
  });
  scenarioSelect.addEventListener("change", () => {
    historyFilters.scenario = scenarioSelect.value;
    historyFilters.page = 1;
    renderResults();
  });
  outcomeSelect.addEventListener("change", () => {
    historyFilters.outcome = outcomeSelect.value;
    historyFilters.page = 1;
    renderResults();
  });
  sortSelect.addEventListener("change", () => {
    historyFilters.sort = sortSelect.value;
    historyFilters.page = 1;
    renderResults();
  });

  const card = el("section", { className: "card stack-md" },
    el("div", {},
      el("h2", { className: "card-title", text: "Simulated History Archive" }),
      el("p", { className: "card-subtitle", text: "Filter by scenario label, outcome category, date order, or note keywords." })
    ),
    el("div", { className: "filter-row" },
      el("div", { className: "form-field" },
        el("label", { className: "form-label", for: "history-search", text: "Search Notes & Labels" }),
        searchInput
      ),
      el("div", { className: "form-field" },
        el("label", { className: "form-label", for: "history-scenario", text: "Scenario Label" }),
        scenarioSelect
      ),
      el("div", { className: "form-field" },
        el("label", { className: "form-label", for: "history-outcome", text: "Outcome Category" }),
        outcomeSelect
      ),
      el("div", { className: "form-field" },
        el("label", { className: "form-label", for: "history-sort", text: "Sort Order" }),
        sortSelect
      )
    ),
    resultsHost
  );

  renderResults();

  return renderAppShell({
    currentPath: "/app/history",
    pageTitle: "Journal History",
    state,
    onQuickNewEntry: () => openEntryFormModal(),
    contentNode: card,
  });
}
