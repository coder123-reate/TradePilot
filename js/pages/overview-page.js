"use strict";

import { buildBalanceSeries, computeDashboardMetrics } from "../calculations.js";
import { renderAppShell } from "../components/app-shell.js";
import { renderBalanceChart } from "../components/charts.js";
import { openEntryDetailModal, openEntryFormModal } from "../components/entry-modal.js";
import { store } from "../store.js";
import { el, formatDemoCurrency, formatDisplayDate, getOutcomeMeta } from "../utils.js";

export function renderOverviewPage(navigate) {
  const state = store.getState();
  const entries = state.journalEntries;
  const startingBalance = state.settings.simulatedStartingBalance;
  const metrics = computeDashboardMetrics(entries, startingBalance);
  const series = buildBalanceSeries(entries, startingBalance);

  const recentEntries = [...entries]
    .sort((a, b) => String(b.date).localeCompare(String(a.date)) || String(b.createdAt).localeCompare(String(a.createdAt)))
    .slice(0, 5);

  const kpiCards = el("section", { "aria-label": "Simulated summary metrics", className: "kpi-grid" },
    el("article", { className: "kpi-card" },
      el("span", { className: "kpi-label", text: "Simulated Starting Balance" }),
      el("strong", { className: "kpi-value tabular-nums", text: formatDemoCurrency(startingBalance) }),
      el("span", { className: "kpi-meta", text: "Fictional DEMO-USD baseline" })
    ),
    el("article", { className: "kpi-card" },
      el("span", { className: "kpi-label", text: "Simulated Current Balance" }),
      el("strong", {
        className: "kpi-value tabular-nums",
        style: metrics.valid && metrics.netHypotheticalChange >= 0 ? "color: var(--positive-fg);" : "color: var(--negative-fg);",
        text: metrics.valid ? formatDemoCurrency(metrics.simulatedCurrentBalance) : "Invalid data",
      }),
      el("span", {
        className: "kpi-meta tabular-nums",
        text: metrics.valid
          ? `Net change: ${formatDemoCurrency(metrics.netHypotheticalChange, { signed: true })}${metrics.balanceChangePercent !== null ? ` (${metrics.balanceChangePercent >= 0 ? "+" : ""}${metrics.balanceChangePercent}%)` : ""}`
          : "Fix invalid records",
      })
    ),
    el("article", { className: "kpi-card" },
      el("span", { className: "kpi-label", text: "Journal Entries" }),
      el("strong", { className: "kpi-value tabular-nums", text: String(metrics.entryCount) }),
      el("span", { className: "kpi-meta", text: `${state.learningNotes.length} learning notes saved` })
    ),
    el("article", { className: "kpi-card" },
      el("span", { className: "kpi-label", text: "Hypothetical Outcomes" }),
      el("strong", {
        className: "kpi-value tabular-nums",
        text: `${metrics.positiveCount} Pos / ${metrics.negativeCount} Neg`,
      }),
      el("span", {
        className: "kpi-meta",
        text: metrics.positiveRatePercent !== null
          ? `${metrics.positiveRatePercent}% positive share (demo only)`
          : "No evaluated entries yet",
      })
    )
  );

  const chartCard = el("section", { className: "card" },
    el("div", { className: "card-header" },
      el("div", {},
        el("h2", { className: "card-title", text: "Simulated Balance Curve (Educational Demo)" }),
        el("p", { className: "card-subtitle", text: "Cumulative hypothetical DEMO-USD balance across chronological entries. Not a prediction of real performance." })
      ),
      el("span", { className: "badge badge-demo", text: "SIMULATED DATA" })
    ),
    el("div", { className: "chart-box" }, renderBalanceChart(series))
  );

  const recentContent = recentEntries.length === 0
    ? el("div", { className: "empty-state" },
        el("h3", { style: "margin: 0;", text: "No simulated entries yet" }),
        el("p", { text: "Log your first hypothetical scenario to see recent entries and simulated balance updates." }),
        el("button", {
          type: "button",
          className: "btn btn-primary btn-sm",
          text: "+ Add First Entry",
          onClick: () => openEntryFormModal(),
        })
      )
    : el("div", { className: "table-wrap" },
        el("table", { className: "data-table" },
          el("thead", {},
            el("tr", {},
              el("th", { text: "Date" }),
              el("th", { text: "Instrument" }),
              el("th", { text: "Scenario" }),
              el("th", { text: "Outcome" }),
              el("th", { text: "Sim Result" })
            )
          ),
          el("tbody", {},
            recentEntries.map((entry) => {
              const meta = getOutcomeMeta(entry.outcome);
              return el("tr", {},
                el("td", { text: formatDisplayDate(entry.date) }),
                el("td", {},
                  el("button", {
                    type: "button",
                    className: "btn btn-ghost btn-sm",
                    style: "padding: 2px 6px;",
                    text: entry.instrumentLabel,
                    onClick: () => openEntryDetailModal(entry),
                  })
                ),
                el("td", { text: entry.scenario }),
                el("td", {}, el("span", { className: meta.badgeClass, text: `${meta.symbol} ${meta.label}` })),
                el("td", {
                  className: "tabular-nums",
                  style: `font-weight: 600; color: ${entry.outcome === "positive" ? "var(--positive-fg)" : entry.outcome === "negative" ? "var(--negative-fg)" : "var(--text-secondary)"};`,
                  text: formatDemoCurrency(entry.hypotheticalResult, { signed: true }),
                })
              );
            })
          )
        )
      );

  const recentCard = el("section", { className: "card" },
    el("div", { className: "card-header" },
      el("div", {},
        el("h2", { className: "card-title", text: "Recent Simulated Entries" }),
        el("p", { className: "card-subtitle", text: "Click any instrument label to inspect, edit, or delete the record." })
      ),
      el("button", {
        type: "button",
        className: "btn btn-secondary btn-sm",
        text: "View All History →",
        onClick: () => navigate("/app/history"),
      })
    ),
    recentContent
  );

  const disclaimer = el("div", { className: "notice-banner" },
    el("span", { text: "Educational Demo Only: Metrics use documented sample formulas in DEMO-USD and never constitute financial advice or live trading signals." }),
    el("button", {
      type: "button",
      className: "btn btn-secondary btn-sm",
      text: "Open Journal",
      onClick: () => navigate("/app/journal"),
    })
  );

  return renderAppShell({
    currentPath: "/app/overview",
    pageTitle: "Overview Dashboard",
    state,
    onQuickNewEntry: () => openEntryFormModal(),
    contentNode: el("div", { className: "stack-lg" }, disclaimer, kpiCards, chartCard, recentCard),
  });
}
