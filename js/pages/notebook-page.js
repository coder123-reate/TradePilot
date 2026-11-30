"use strict";

import { renderAppShell } from "../components/app-shell.js";
import { openEntryFormModal } from "../components/entry-modal.js";
import { closeModal, openConfirmModal, openModal } from "../components/modal.js";
import { showToast } from "../components/toast.js";
import { store } from "../store.js";
import { clearEl, el, formatDisplayDate } from "../utils.js";

const notebookState = {
  search: "",
  tag: "all",
};

function openNoteModal(note = null) {
  const isEdit = Boolean(note);
  const titleInput = el("input", {
    id: "note-title",
    type: "text",
    className: "form-control",
    value: note?.title || "",
    placeholder: "e.g., Checklist before logging scenarios",
  });
  const tagsInput = el("input", {
    id: "note-tags",
    type: "text",
    className: "form-control",
    value: note?.tags?.join(", ") || "",
    placeholder: "e.g., discipline, mindset, checklist",
  });
  const bodyInput = el("textarea", {
    id: "note-body",
    className: "form-control",
    style: "min-height: 150px;",
    placeholder: "Write your study takeaway or reflection…",
  });
  bodyInput.value = note?.body || "";

  const errSummary = el("div", { className: "form-error-summary", hidden: true, role: "alert" });
  const titleErr = el("p", { className: "field-error", hidden: true });
  const bodyErr = el("p", { className: "field-error", hidden: true });

  const form = el("form", { className: "stack-md", novalidate: true },
    errSummary,
    el("div", { className: "form-field" },
      el("label", { className: "form-label", for: "note-title", text: "Title *" }),
      titleInput,
      titleErr
    ),
    el("div", { className: "form-field" },
      el("label", { className: "form-label", for: "note-tags", text: "Tags (Optional, comma-separated)" }),
      tagsInput
    ),
    el("div", { className: "form-field" },
      el("label", { className: "form-label", for: "note-body", text: "Learning Note Content *" }),
      bodyInput,
      bodyErr
    )
  );

  const cancelBtn = el("button", { type: "button", className: "btn btn-secondary", text: "Cancel", onClick: closeModal });
  const saveBtn = el("button", { type: "submit", className: "btn btn-primary", text: isEdit ? "Save Note" : "Create Note" });

  let saving = false;
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (saving) return;
    saving = true;
    saveBtn.disabled = true;

    titleErr.hidden = true;
    bodyErr.hidden = true;
    errSummary.hidden = true;

    const payload = {
      title: titleInput.value,
      tags: tagsInput.value,
      body: bodyInput.value,
    };

    const res = isEdit
      ? store.updateLearningNote(note.id, payload)
      : store.addLearningNote(payload);

    saving = false;
    saveBtn.disabled = false;

    if (!res.ok) {
      if (res.errors?.title) {
        titleErr.textContent = res.errors.title;
        titleErr.hidden = false;
      }
      if (res.errors?.body) {
        bodyErr.textContent = res.errors.body;
        bodyErr.hidden = false;
      }
      if (res.errors?._form) {
        errSummary.textContent = res.errors._form;
        errSummary.hidden = false;
      }
      return;
    }

    closeModal();
    showToast(isEdit ? "Learning note updated." : "Learning note saved.", "success");
  });

  saveBtn.addEventListener("click", () => form.requestSubmit());

  openModal({
    title: isEdit ? "Edit Learning Note" : "New Learning Note",
    bodyNode: form,
    footerNodes: [cancelBtn, saveBtn],
  });
}

export function renderNotebookPage() {
  const state = store.getState();
  const allNotes = state.learningNotes;
  const allTags = Array.from(new Set(allNotes.flatMap((n) => n.tags || []))).sort();
  if (notebookState.tag !== "all" && !allTags.includes(notebookState.tag)) {
    notebookState.tag = "all";
  }

  const searchInput = el("input", {
    id: "notebook-search",
    type: "search",
    className: "form-control",
    placeholder: "Search learning notes…",
    value: notebookState.search,
  });

  const tagSelect = el("select", { id: "notebook-tag", className: "form-control" },
    el("option", { value: "all", selected: notebookState.tag === "all", text: "All tags" }),
    allTags.map((t) => el("option", { value: t, selected: notebookState.tag === t, text: `#${t}` }))
  );

  const listHost = el("div");

  function renderNotes() {
    clearEl(listHost);
    const notes = store.getState().learningNotes;

    if (notes.length === 0) {
      listHost.appendChild(
        el("div", { className: "empty-state" },
          el("h2", { style: "font-size: var(--text-lg); margin: 0;", text: "No learning notes yet" }),
          el("p", { text: "Capture study checklists, mindset reminders, and reflections alongside your simulated journal." }),
          el("button", { type: "button", className: "btn btn-primary", text: "+ New Learning Note", onClick: () => openNoteModal() })
        )
      );
      return;
    }

    const q = notebookState.search.trim().toLowerCase();
    const filtered = notes.filter((n) => {
      if (notebookState.tag !== "all" && !(n.tags || []).includes(notebookState.tag)) return false;
      if (!q) return true;
      return (
        n.title.toLowerCase().includes(q) ||
        n.body.toLowerCase().includes(q) ||
        (n.tags || []).some((t) => t.includes(q))
      );
    });

    if (filtered.length === 0) {
      listHost.appendChild(
        el("div", { className: "empty-state" },
          el("h2", { style: "font-size: var(--text-lg); margin: 0;", text: "No matching notes" }),
          el("p", { text: "No notes matched your current search or tag filter." }),
          el("button", {
            type: "button",
            className: "btn btn-secondary btn-sm",
            text: "Clear Filters",
            onClick: () => {
              notebookState.search = "";
              notebookState.tag = "all";
              searchInput.value = "";
              tagSelect.value = "all";
              renderNotes();
            },
          })
        )
      );
      return;
    }

    const grid = el("div", { className: "notes-grid" },
      filtered.map((note) =>
        el("article", { className: "card stack-md" },
          el("div", { style: "display: flex; justify-content: space-between; gap: 8px; align-items: flex-start;" },
            el("div", {},
              el("h3", { style: "font-size: var(--text-lg); margin-bottom: 4px;", text: note.title }),
              el("span", { style: "font-size: var(--text-xs); color: var(--text-muted);", text: `Updated ${formatDisplayDate(note.updatedAt.slice(0, 10))}` })
            )
          ),
          el("p", { style: "white-space: pre-wrap; color: var(--text-secondary); font-size: var(--text-sm); margin: 0;", text: note.body }),
          note.tags?.length
            ? el("div", { className: "tag-list" }, note.tags.map((t) => el("span", { className: "tag-pill", text: `#${t}` })))
            : null,
          el("div", { className: "table-actions", style: "margin-top: auto;" },
            el("button", { type: "button", className: "btn btn-secondary btn-sm", text: "Edit", onClick: () => openNoteModal(note) }),
            el("button", {
              type: "button",
              className: "btn btn-danger btn-sm",
              text: "Delete",
              onClick: () => {
                openConfirmModal({
                  title: "Delete Learning Note?",
                  message: `Remove "${note.title}" from your local notebook?`,
                  confirmLabel: "Delete Note",
                  onConfirm: () => {
                    const res = store.deleteLearningNote(note.id);
                    if (res.ok) showToast("Learning note deleted.", "success");
                  },
                });
              },
            })
          )
        )
      )
    );
    listHost.appendChild(grid);
  }

  searchInput.addEventListener("input", () => {
    notebookState.search = searchInput.value;
    renderNotes();
  });
  tagSelect.addEventListener("change", () => {
    notebookState.tag = tagSelect.value;
    renderNotes();
  });

  const mainCard = el("section", { className: "card stack-md" },
    el("div", { className: "toolbar" },
      el("div", {},
        el("h2", { className: "card-title", text: "Study Notebook" }),
        el("p", { className: "card-subtitle", text: "Keep personal checklists, risk-concept summaries, and behavioral takeaways." })
      ),
      el("button", { type: "button", className: "btn btn-primary", text: "+ New Learning Note", onClick: () => openNoteModal() })
    ),
    el("div", { className: "filter-row" },
      el("div", { className: "form-field" },
        el("label", { className: "form-label", for: "notebook-search", text: "Search Notes" }),
        searchInput
      ),
      el("div", { className: "form-field", style: "max-width: 220px;" },
        el("label", { className: "form-label", for: "notebook-tag", text: "Filter by Tag" }),
        tagSelect
      )
    ),
    listHost
  );

  renderNotes();

  return renderAppShell({
    currentPath: "/app/notebook",
    pageTitle: "Notebook",
    state,
    onQuickNewEntry: () => openEntryFormModal(),
    contentNode: mainCard,
  });
}
