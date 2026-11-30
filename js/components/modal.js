"use strict";

import { clearEl, el } from "../utils.js";

let activeCleanup = null;

/**
 * Open an accessible modal dialog with Escape handling and focus restoration.
 */
export function openModal({ title, bodyNode, footerNodes = [] }) {
  closeModal();

  const root = document.getElementById("modal-root");
  if (!root) return { close: () => {} };

  const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  const titleId = `modal-title-${Date.now()}`;

  const closeBtn = el("button", {
    type: "button",
    className: "btn btn-ghost btn-sm",
    "aria-label": "Close dialog",
    text: "✕",
    onClick: closeModal,
  });

  const panel = el("div", {
    className: "modal-panel",
    role: "dialog",
    "aria-modal": "true",
    "aria-labelledby": titleId,
  },
    el("div", { className: "modal-header" },
      el("h2", { id: titleId, className: "modal-title", text: title }),
      closeBtn
    ),
    el("div", { className: "modal-body" }, bodyNode),
    footerNodes.length > 0 ? el("div", { className: "modal-footer" }, footerNodes) : null
  );

  const backdrop = el("div", {
    className: "modal-backdrop",
    onClick: (e) => {
      if (e.target === backdrop) closeModal();
    },
  }, panel);

  function onKeyDown(e) {
    if (e.key === "Escape") {
      e.preventDefault();
      closeModal();
      return;
    }
    if (e.key === "Tab") {
      const focusable = panel.querySelectorAll(
        'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  }

  document.addEventListener("keydown", onKeyDown);
  root.appendChild(backdrop);

  const firstInput = panel.querySelector("input, select, textarea, button");
  if (firstInput instanceof HTMLElement) {
    firstInput.focus();
  }

  activeCleanup = () => {
    document.removeEventListener("keydown", onKeyDown);
    clearEl(root);
    if (previousFocus && previousFocus.isConnected) {
      previousFocus.focus();
    }
    activeCleanup = null;
  };

  return { close: closeModal };
}

export function closeModal() {
  if (typeof activeCleanup === "function") {
    activeCleanup();
  }
}

/**
 * Open a confirmation modal for destructive actions.
 */
export function openConfirmModal({ title, message, confirmLabel = "Confirm", confirmClass = "btn btn-danger", onConfirm }) {
  const cancelBtn = el("button", {
    type: "button",
    className: "btn btn-secondary",
    text: "Cancel",
    onClick: closeModal,
  });

  const confirmBtn = el("button", {
    type: "button",
    className: confirmClass,
    text: confirmLabel,
    onClick: () => {
      closeModal();
      onConfirm();
    },
  });

  openModal({
    title,
    bodyNode: el("p", { style: "color: var(--text-secondary); margin: 0;", text: message }),
    footerNodes: [cancelBtn, confirmBtn],
  });
}
