"use strict";

import { renderAppShell } from "../components/app-shell.js";
import { openEntryFormModal } from "../components/entry-modal.js";
import { openConfirmModal } from "../components/modal.js";
import { showToast } from "../components/toast.js";
import { store } from "../store.js";
import { el, formatDemoCurrency } from "../utils.js";

export function renderSettingsPage() {
  const state = store.getState();

  const nameInput = el("input", {
    id: "settings-learner-name",
    type: "text",
    className: "form-control",
    value: state.settings.learnerName,
  });

  const balanceInput = el("input", {
    id: "settings-start-balance",
    type: "number",
    step: "0.01",
    className: "form-control",
    value: state.settings.simulatedStartingBalance,
  });

  const errEl = el("div", { className: "form-error-summary", hidden: true, role: "alert" });

  const profileForm = el("form", {
    className: "card stack-md",
    novalidate: true,
    onSubmit: (e) => {
      e.preventDefault();
      errEl.hidden = true;
      const res = store.updateSettings({
        learnerName: nameInput.value,
        simulatedStartingBalance: balanceInput.value,
      });
      if (!res.ok) {
        errEl.textContent = res.error;
        errEl.hidden = false;
        return;
      }
      showToast("Simulation settings saved locally.", "success");
    },
  },
    el("div", {},
      el("h2", { className: "card-title", text: "Demo Workspace Preferences" }),
      el("p", { className: "card-subtitle", text: "Customize your local learner profile and fictional DEMO-USD starting baseline." })
    ),
    errEl,
    el("div", { className: "form-grid form-grid-2" },
      el("div", { className: "form-field" },
        el("label", { className: "form-label", for: "settings-learner-name", text: "Demo Learner Display Name" }),
        nameInput
      ),
      el("div", { className: "form-field" },
        el("label", { className: "form-label", for: "settings-start-balance", text: "Simulated Starting Balance (DEMO-USD)" }),
        balanceInput,
        el("span", { className: "form-hint", text: `Default baseline: ${formatDemoCurrency(10000, { includeLabel: true })}` })
      )
    ),
    el("div", {},
      el("button", { type: "submit", className: "btn btn-primary", text: "Save Preferences" })
    )
  );

  const resetCard = el("section", { className: "card stack-md" },
    el("div", {},
      el("h2", { className: "card-title", text: "Reset Demo Data" }),
      el("p", { className: "card-subtitle", text: "Restore the starter fictional journal entries, learning notes, and $10,000.00 DEMO-USD baseline. This replaces any local edits you made in this browser." })
    ),
    el("div", {},
      el("button", {
        type: "button",
        className: "btn btn-danger",
        text: "Reset Demo Data to Defaults",
        onClick: () => {
          openConfirmModal({
            title: "Reset Demo Data?",
            message: "This will replace your current local journal entries and learning notes with the original fictional starter dataset ($10,000.00 DEMO-USD). Continue?",
            confirmLabel: "Reset Demo Data",
            onConfirm: () => {
              store.resetDemoData();
              showToast("Demo dataset restored to initial defaults.", "success");
            },
          });
        },
      })
    )
  );

  const disclaimerCard = el("section", { className: "card stack-md" },
    el("div", { style: "display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px;" },
      el("h2", { className: "card-title", text: "Application Information & Simulation Disclaimer" }),
      el("span", { className: "badge badge-demo", text: "Level 1 Prototype · v1.0.0" })
    ),
    el("ul", { style: "color: var(--text-secondary); font-size: var(--text-sm); padding-left: 1.2rem; margin: 0; display: grid; gap: 8px;" },
      el("li", { text: "TradePilot is an educational, simulation-only journal for learning how to record and reflect on hypothetical market scenarios." }),
      el("li", { text: "All currency figures use fictional DEMO-USD and never involve real-money deposits, withdrawals, payouts, or broker connections." }),
      el("li", { text: "Simulated outcomes and sample charts do not predict real-world market performance and are not financial advice." }),
      el("li", { text: "Data is stored only in this browser's localStorage under key tradepilot.v1.state." })
    )
  );

  return renderAppShell({
    currentPath: "/app/settings",
    pageTitle: "Settings",
    state,
    onQuickNewEntry: () => openEntryFormModal(),
    contentNode: el("div", { className: "stack-lg" }, profileForm, resetCard, disclaimerCard),
  });
}
