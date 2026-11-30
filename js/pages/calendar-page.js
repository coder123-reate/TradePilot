"use strict";

import { renderAppShell } from "../components/app-shell.js";
import { openEntryDetailModal, openEntryFormModal } from "../components/entry-modal.js";
import { store } from "../store.js";
import { clearEl, el, formatDemoCurrency, formatDisplayDate, getOutcomeMeta, todayIsoDate } from "../utils.js";

const calendarState = {
  year: 2026,
  month: 10, // 0-indexed (10 = November)
  selectedDate: "2026-11-25",
  initialized: false,
};

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function renderCalendarPage() {
  const state = store.getState();
  const entries = state.journalEntries;

  if (!calendarState.initialized) {
    calendarState.initialized = true;
    const latest = [...entries].sort((a, b) => String(b.date).localeCompare(String(a.date)))[0];
    const seedDate = latest?.date || todayIsoDate();
    const [y, m] = seedDate.split("-").map(Number);
    if (y && m) {
      calendarState.year = y;
      calendarState.month = m - 1;
      calendarState.selectedDate = seedDate;
    }
  }

  const byDate = new Map();
  for (const e of entries) {
    if (!byDate.has(e.date)) byDate.set(e.date, []);
    byDate.get(e.date).push(e);
  }

  const monthHeading = el("h2", { className: "card-title" });
  const gridHost = el("div", { className: "calendar-grid" });
  const detailHost = el("div", { className: "card stack-md" });

  function renderSelectedDatePanel() {
    clearEl(detailHost);
    const dayEntries = byDate.get(calendarState.selectedDate) || [];

    detailHost.appendChild(
      el("div", { className: "card-header", style: "margin-bottom: 0;" },
        el("div", {},
          el("h2", { className: "card-title", text: formatDisplayDate(calendarState.selectedDate) }),
          el("p", { className: "card-subtitle", text: `${dayEntries.length} simulated ${dayEntries.length === 1 ? "entry" : "entries"} recorded` })
        ),
        el("button", {
          type: "button",
          className: "btn btn-primary btn-sm",
          text: "+ Log Entry",
          onClick: () => openEntryFormModal(),
        })
      )
    );

    if (dayEntries.length === 0) {
      detailHost.appendChild(
        el("div", { className: "empty-state" },
          el("p", { text: "No simulated entries were logged on this date. Select a highlighted date or add a new entry." })
        )
      );
      return;
    }

    const list = el("div", { className: "stack-md" });
    for (const entry of dayEntries) {
      const meta = getOutcomeMeta(entry.outcome);
      list.appendChild(
        el("article", {
          style: "padding: var(--space-4); border: 1px solid var(--border-subtle); border-radius: var(--radius-md); background: var(--bg-input);",
        },
          el("div", { style: "display: flex; justify-content: space-between; gap: 8px; align-items: center; margin-bottom: 6px;" },
            el("strong", { text: `${entry.instrumentLabel} · ${entry.scenario}` }),
            el("span", { className: meta.badgeClass, text: `${meta.symbol} ${formatDemoCurrency(entry.hypotheticalResult, { signed: true })}` })
          ),
          el("p", { style: "color: var(--text-secondary); font-size: var(--text-sm); margin-bottom: var(--space-3);", text: entry.notes }),
          el("button", {
            type: "button",
            className: "btn btn-secondary btn-sm",
            text: "Inspect / Edit",
            onClick: () => openEntryDetailModal(entry),
          })
        )
      );
    }
    detailHost.appendChild(list);
  }

  function renderGrid() {
    clearEl(gridHost);
    const { year, month } = calendarState;
    const monthLabel = new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric" }).format(new Date(year, month, 1));
    monthHeading.textContent = monthLabel;

    const firstWeekday = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    for (let i = 0; i < firstWeekday; i += 1) {
      gridHost.appendChild(el("div", { className: "calendar-day is-muted", "aria-hidden": "true" }));
    }

    for (let day = 1; day <= daysInMonth; day += 1) {
      const iso = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
      const dayEntries = byDate.get(iso) || [];
      const isSelected = calendarState.selectedDate === iso;

      const btn = el("button", {
        type: "button",
        className: `calendar-day ${isSelected ? "is-selected" : ""}`,
        "aria-pressed": String(isSelected),
        "aria-label": `${formatDisplayDate(iso)}, ${dayEntries.length} simulated ${dayEntries.length === 1 ? "entry" : "entries"}`,
        onClick: () => {
          calendarState.selectedDate = iso;
          renderGrid();
          renderSelectedDatePanel();
        },
      },
        el("span", { className: "calendar-day-num", text: String(day) }),
        dayEntries.length > 0
          ? el("span", { className: "calendar-day-count", text: `${dayEntries.length} log${dayEntries.length > 1 ? "s" : ""}` })
          : null
      );
      gridHost.appendChild(btn);
    }
  }

  function shiftMonth(delta) {
    const next = new Date(calendarState.year, calendarState.month + delta, 1);
    calendarState.year = next.getFullYear();
    calendarState.month = next.getMonth();
    calendarState.selectedDate = `${calendarState.year}-${String(calendarState.month + 1).padStart(2, "0")}-01`;
    renderGrid();
    renderSelectedDatePanel();
  }

  const calendarCard = el("section", { className: "card stack-md" },
    el("div", { className: "card-header", style: "margin-bottom: 0;" },
      el("div", {},
        monthHeading,
        el("p", { className: "card-subtitle", text: "Educational activity log by date (no market-event predictions)." })
      ),
      el("div", { className: "table-actions" },
        el("button", { type: "button", className: "btn btn-secondary btn-sm", "aria-label": "Previous month", text: "← Prev", onClick: () => shiftMonth(-1) }),
        el("button", {
          type: "button",
          className: "btn btn-ghost btn-sm",
          text: "Today",
          onClick: () => {
            const today = todayIsoDate();
            const [y, m] = today.split("-").map(Number);
            calendarState.year = y;
            calendarState.month = m - 1;
            calendarState.selectedDate = today;
            renderGrid();
            renderSelectedDatePanel();
          },
        }),
        el("button", { type: "button", className: "btn btn-secondary btn-sm", "aria-label": "Next month", text: "Next →", onClick: () => shiftMonth(1) })
      )
    ),
    el("div", { className: "calendar-weekdays" }, WEEKDAYS.map((d) => el("div", { className: "calendar-weekday", text: d }))),
    gridHost
  );

  renderGrid();
  renderSelectedDatePanel();

  return renderAppShell({
    currentPath: "/app/calendar",
    pageTitle: "Learning Calendar",
    state,
    onQuickNewEntry: () => openEntryFormModal(),
    contentNode: el("div", { className: "calendar-layout" }, calendarCard, detailHost),
  });
}
