"use strict";

import { VALID_DIRECTIONS, VALID_MOODS } from "../calculations.js";
import { store } from "../store.js";
import { clearEl, el, formatDemoCurrency, formatDisplayDate, formatSimPrice, getOutcomeMeta, todayIsoDate } from "../utils.js";
import { closeModal, openConfirmModal, openModal } from "./modal.js";
import { showToast } from "./toast.js";

/**
 * Open an accessible Create or Edit modal for a simulated JournalEntry.
 */
export function openEntryFormModal({ entry = null, onSaved } = {}) {
  const isEdit = Boolean(entry);
  const form = el("form", { className: "form-grid", novalidate: true });
  const errorSummary = el("div", { className: "form-error-summary", hidden: true, role: "alert" });
  const fieldErrors = {};

  function makeField({ id, name, label, type = "text", value = "", placeholder = "", hint = "", step, options }) {
    let control;
    if (type === "select") {
      control = el("select", { id, name, className: "form-control" },
        options.map((opt) =>
          el("option", { value: opt.value, selected: opt.value === value, text: opt.label })
        )
      );
    } else if (type === "textarea") {
      control = el("textarea", { id, name, className: "form-control", placeholder, value });
      control.value = value;
    } else {
      control = el("input", {
        id,
        name,
        type,
        className: "form-control",
        value: value ?? "",
        placeholder,
        step,
      });
    }

    const errEl = el("p", { className: "field-error", id: `${id}-err`, hidden: true });
    fieldErrors[name] = { control, errEl };

    return el("div", { className: "form-field" },
      el("label", { className: "form-label", for: id, text: label }),
      control,
      hint ? el("span", { className: "form-hint", text: hint }) : null,
      errEl
    );
  }

  const row1 = el("div", { className: "form-grid form-grid-2" },
    makeField({
      id: "entry-date",
      name: "date",
      label: "Scenario Date *",
      type: "date",
      value: entry?.date || todayIsoDate(),
    }),
    makeField({
      id: "entry-instrument",
      name: "instrumentLabel",
      label: "Fictional Instrument Label *",
      value: entry?.instrumentLabel || "DEMO-EURUSD",
      placeholder: "e.g., DEMO-EURUSD or DEMO-AAPL",
      hint: "Use fictional DEMO-* labels.",
    })
  );

  const row2 = el("div", { className: "form-grid form-grid-2" },
    makeField({
      id: "entry-scenario",
      name: "scenario",
      label: "Scenario / Setup *",
      value: entry?.scenario || "",
      placeholder: "e.g., Support Bounce",
    }),
    makeField({
      id: "entry-direction",
      name: "direction",
      label: "Simulated Direction *",
      type: "select",
      value: entry?.direction || VALID_DIRECTIONS[0],
      options: VALID_DIRECTIONS.map((d) => ({ value: d, label: d })),
    })
  );

  const row3 = el("div", { className: "form-grid form-grid-2" },
    makeField({
      id: "entry-start-val",
      name: "entryValue",
      label: "Hypothetical Entry Value *",
      type: "number",
      step: "any",
      value: entry?.entryValue ?? "",
      placeholder: "e.g., 1.0850",
    }),
    makeField({
      id: "entry-exit-val",
      name: "exitValue",
      label: "Hypothetical Exit Value *",
      type: "number",
      step: "any",
      value: entry?.exitValue ?? "",
      placeholder: "e.g., 1.0910",
    })
  );

  const row4 = el("div", { className: "form-grid form-grid-2" },
    makeField({
      id: "entry-result",
      name: "hypotheticalResult",
      label: "Hypothetical Result (DEMO-USD) *",
      type: "number",
      step: "0.01",
      value: entry?.hypotheticalResult ?? "",
      placeholder: "e.g., 125.00 or -65.00",
      hint: "Positive, negative, or 0 for break-even.",
    }),
    makeField({
      id: "entry-mood",
      name: "mood",
      label: "Mood / Focus Reflection (Optional)",
      type: "select",
      value: entry?.mood || "",
      options: VALID_MOODS.map((m) => ({ value: m, label: m || "— Not specified —" })),
    })
  );

  const notesField = makeField({
    id: "entry-notes",
    name: "notes",
    label: "Notes & Lessons Learned *",
    type: "textarea",
    value: entry?.notes || "",
    placeholder: "What did you observe? Did you follow your checklist?",
  });

  const submitBtn = el("button", {
    type: "submit",
    className: "btn btn-primary",
    text: isEdit ? "Save Changes" : "Add Simulated Entry",
  });

  const cancelBtn = el("button", {
    type: "button",
    className: "btn btn-secondary",
    text: "Cancel",
    onClick: closeModal,
  });

  form.append(errorSummary, row1, row2, row3, row4, notesField);

  let isSubmitting = false;

  function applyErrors(errors) {
    for (const { control, errEl } of Object.values(fieldErrors)) {
      control.removeAttribute("aria-invalid");
      errEl.hidden = true;
      errEl.textContent = "";
    }
    errorSummary.hidden = true;
    errorSummary.textContent = "";

    const keys = Object.keys(errors);
    if (errors._form) {
      errorSummary.textContent = errors._form;
      errorSummary.hidden = false;
    } else if (keys.length > 0) {
      errorSummary.textContent = "Please review the highlighted fields before saving.";
      errorSummary.hidden = false;
    }

    for (const [name, msg] of Object.entries(errors)) {
      if (fieldErrors[name]) {
        fieldErrors[name].control.setAttribute("aria-invalid", "true");
        fieldErrors[name].errEl.textContent = msg;
        fieldErrors[name].errEl.hidden = false;
      }
    }
  }

  function handleSave(e) {
    e.preventDefault();
    if (isSubmitting) return;
    isSubmitting = true;
    submitBtn.disabled = true;

    const formData = new FormData(form);
    const payload = {
      date: formData.get("date"),
      instrumentLabel: formData.get("instrumentLabel"),
      scenario: formData.get("scenario"),
      direction: formData.get("direction"),
      entryValue: formData.get("entryValue"),
      exitValue: formData.get("exitValue"),
      hypotheticalResult: formData.get("hypotheticalResult"),
      mood: formData.get("mood"),
      notes: formData.get("notes"),
    };

    const res = isEdit
      ? store.updateJournalEntry(entry.id, payload)
      : store.addJournalEntry(payload);

    isSubmitting = false;
    submitBtn.disabled = false;

    if (!res.ok) {
      applyErrors(res.errors || { _form: "Unable to save entry." });
      return;
    }

    closeModal();
    showToast(isEdit ? "Simulated entry updated." : "Simulated entry added.", "success");
    if (typeof onSaved === "function") onSaved(res.entry);
  }

  form.addEventListener("submit", handleSave);
  submitBtn.addEventListener("click", () => form.requestSubmit());

  openModal({
    title: isEdit ? `Edit Entry — ${entry.instrumentLabel}` : "New Simulated Journal Entry",
    bodyNode: form,
    footerNodes: [cancelBtn, submitBtn],
  });
}

/**
 * Open a detail modal for inspecting, editing, or deleting a JournalEntry.
 */
export function openEntryDetailModal(entry, { onChanged } = {}) {
  const meta = getOutcomeMeta(entry.outcome);

  const body = el("div", { className: "stack-md" },
    el("div", { className: "notice-banner" },
      el("span", { text: "Educational Simulation Record — Hypothetical values only." }),
      el("span", { className: meta.badgeClass, text: `${meta.symbol} ${meta.label}` })
    ),
    el("dl", { className: "detail-dl" },
      el("div", {}, el("dt", { text: "Date" }), el("dd", { text: formatDisplayDate(entry.date) })),
      el("div", {}, el("dt", { text: "Instrument (Demo)" }), el("dd", { text: entry.instrumentLabel })),
      el("div", {}, el("dt", { text: "Scenario / Setup" }), el("dd", { text: entry.scenario })),
      el("div", {}, el("dt", { text: "Direction" }), el("dd", { text: entry.direction })),
      el("div", {}, el("dt", { text: "Entry Value" }), el("dd", { className: "tabular-nums", text: formatSimPrice(entry.entryValue) })),
      el("div", {}, el("dt", { text: "Exit Value" }), el("dd", { className: "tabular-nums", text: formatSimPrice(entry.exitValue) })),
      el("div", {},
        el("dt", { text: "Hypothetical Result" }),
        el("dd", {
          className: "tabular-nums",
          style: `color: ${entry.outcome === "positive" ? "var(--positive-fg)" : entry.outcome === "negative" ? "var(--negative-fg)" : "var(--text-primary)"};`,
          text: formatDemoCurrency(entry.hypotheticalResult, { signed: true, includeLabel: true }),
        })
      ),
      el("div", {}, el("dt", { text: "Mood / Focus" }), el("dd", { text: entry.mood || "Not recorded" }))
    ),
    el("div", {},
      el("h3", { style: "font-size: var(--text-sm); color: var(--text-muted); margin-bottom: var(--space-2);", text: "Notes & Lessons Learned" }),
      el("p", {
        style: "white-space: pre-wrap; background: var(--bg-input); border: 1px solid var(--border-subtle); border-radius: var(--radius-md); padding: var(--space-4); margin: 0;",
        text: entry.notes,
      })
    )
  );

  const closeBtn = el("button", { type: "button", className: "btn btn-secondary", text: "Close", onClick: closeModal });
  const editBtn = el("button", {
    type: "button",
    className: "btn btn-primary",
    text: "Edit Entry",
    onClick: () => openEntryFormModal({ entry, onSaved: onChanged }),
  });
  const deleteBtn = el("button", {
    type: "button",
    className: "btn btn-danger",
    text: "Delete",
    onClick: () => {
      openConfirmModal({
        title: "Delete Simulated Entry?",
        message: `Remove ${entry.instrumentLabel} (${formatDisplayDate(entry.date)}) from your local simulation journal? This cannot be undone.`,
        confirmLabel: "Delete Entry",
        onConfirm: () => {
          const res = store.deleteJournalEntry(entry.id);
          if (res.ok) {
            showToast("Simulated entry deleted.", "success");
            if (typeof onChanged === "function") onChanged();
          }
        },
      });
    },
  });

  openModal({
    title: `${entry.instrumentLabel} — ${entry.scenario}`,
    bodyNode: body,
    footerNodes: [deleteBtn, closeBtn, editBtn],
  });
}
