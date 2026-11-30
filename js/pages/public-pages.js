"use strict";

import { buildBalanceSeries, computeDashboardMetrics } from "../calculations.js";
import { renderBalanceChart } from "../components/charts.js";
import { renderPublicLayout } from "../components/public-chrome.js";
import { showToast } from "../components/toast.js";
import { store } from "../store.js";
import { el, formatDemoCurrency } from "../utils.js";

const FEATURES_LIST = [
  {
    badge: "Journal",
    title: "Structured Simulation Journal",
    desc: "Log fictional instruments, setups, hypothetical entry/exit values, mood reflections, and lessons learned with built-in input validation.",
  },
  {
    badge: "Analytics",
    title: "Transparent Demo Metrics",
    desc: "Track simulated starting and current balance ($10,000.00 DEMO-USD baseline) and outcome counts using documented, beginner-friendly formulas.",
  },
  {
    badge: "History",
    title: "Searchable Journal History",
    desc: "Sort by date, filter by scenario label or outcome category, search your reflection notes, and browse cleanly paginated records.",
  },
  {
    badge: "Calendar",
    title: "Learning Calendar",
    desc: "Spot your journaling consistency across the month and select any date to inspect the simulated scenarios recorded that day.",
  },
  {
    badge: "Notebook",
    title: "Study Notebook & Tags",
    desc: "Capture checklists, mindset reminders, and post-session reflections organized with searchable tags.",
  },
  {
    badge: "Safe",
    title: "100% Simulation-Only",
    desc: "Stored locally in your browser via localStorage. Zero broker connections, zero real-money transactions, and one-click demo data reset.",
  },
];

const HOW_STEPS = [
  {
    step: "1",
    title: "Explore the Sample Workspace",
    desc: "Open the interactive dashboard preloaded with realistic, clearly labeled DEMO-USD examples so you can see how a structured journal looks.",
  },
  {
    step: "2",
    title: "Log Hypothetical Scenarios",
    desc: "Record your practice setup, fictional instrument label, hypothetical entry/exit numbers, and how focused or rushed you felt.",
  },
  {
    step: "3",
    title: "Review & Refine Your Habits",
    desc: "Use History filters, the Learning Calendar, and your Notebook to spot behavioral patterns without risking a cent.",
  },
];

const FAQ_ITEMS = [
  {
    q: "Is TradePilot connected to real brokers or live market accounts?",
    a: "No. TradePilot is strictly an educational, simulation-only prototype. It never connects to brokers, exchanges, payment providers, or live market feeds.",
  },
  {
    q: "What is DEMO-USD?",
    a: "DEMO-USD is a fictional practice currency used across TradePilot (starting at a simulated $10,000.00 balance) so beginners can understand journal math safely.",
  },
  {
    q: "Where is my simulated journal data stored?",
    a: "All entries and learning notes are stored locally inside your current browser using localStorage. Nothing is transmitted to an external server.",
  },
  {
    q: "Do simulated metrics predict real-world trading results?",
    a: "No. Simulated outcomes and sample charts are purely for practicing journaling habits and never predict future or real-world performance.",
  },
  {
    q: "Can I reset the workspace back to the original examples?",
    a: "Yes. Visit Settings inside the dashboard at any time and click Reset Demo Data (with confirmation) to restore the starter dataset.",
  },
];

function createFaqAccordion(items) {
  const list = el("div", { className: "faq-list" });
  items.forEach((item, index) => {
    const panelId = `faq-panel-${index}`;
    const icon = el("span", { "aria-hidden": "true", text: "+" });
    const panel = el("div", { id: panelId, className: "faq-panel", hidden: true },
      el("p", { style: "margin: 0;", text: item.a })
    );
    const trigger = el("button", {
      type: "button",
      className: "faq-trigger",
      "aria-expanded": "false",
      "aria-controls": panelId,
      onClick: () => {
        const expanded = trigger.getAttribute("aria-expanded") === "true";
        trigger.setAttribute("aria-expanded", String(!expanded));
        panel.hidden = expanded;
        icon.textContent = expanded ? "+" : "−";
      },
    },
      el("span", { text: item.q }),
      icon
    );
    list.appendChild(el("div", { className: "faq-item" }, trigger, panel));
  });
  return list;
}

export function renderLandingPage() {
  const state = store.getState();
  const metrics = computeDashboardMetrics(state.journalEntries, state.settings.simulatedStartingBalance);
  const series = buildBalanceSeries(state.journalEntries, state.settings.simulatedStartingBalance);

  const preview = el("div", { className: "preview-frame", "aria-label": "Original TradePilot dashboard preview mockup" },
    el("div", { className: "preview-bar" },
      el("div", { className: "preview-dots", "aria-hidden": "true" }, el("span"), el("span"), el("span")),
      el("span", { text: "TradePilot Workspace Preview" }),
      el("span", { className: "badge badge-demo", text: "DEMO / SIMULATION" })
    ),
    el("div", { className: "preview-kpis" },
      el("div", { className: "preview-kpi" },
        el("small", { text: "Sim Starting" }),
        el("strong", { className: "tabular-nums", text: formatDemoCurrency(state.settings.simulatedStartingBalance) })
      ),
      el("div", { className: "preview-kpi" },
        el("small", { text: "Sim Current" }),
        el("strong", {
          className: "tabular-nums",
          style: "color: var(--accent-400);",
          text: metrics.valid ? formatDemoCurrency(metrics.simulatedCurrentBalance) : "—",
        })
      ),
      el("div", { className: "preview-kpi" },
        el("small", { text: "Entries Logged" }),
        el("strong", { className: "tabular-nums", text: `${metrics.entryCount} simulated` })
      )
    ),
    el("div", { className: "chart-box" }, renderBalanceChart(series))
  );

  const hero = el("section", { className: "hero-section" },
    el("div", { className: "container hero-grid" },
      el("div", {},
        el("span", { className: "badge badge-demo", text: "Educational Simulation Journal" }),
        el("h1", { className: "hero-title" },
          "Build disciplined market habits with a ",
          el("span", { className: "hero-accent", text: "risk-free simulation journal." })
        ),
        el("p", {
          className: "hero-lead",
          text: "TradePilot helps beginners practice recording hypothetical scenarios, reflecting on decision-making, and tracking simulated DEMO-USD progress—all locally in your browser.",
        }),
        el("div", { className: "hero-ctas" },
          el("a", { href: "#/app/overview", className: "btn btn-primary btn-lg", text: "Explore Demo Dashboard" }),
          el("a", { href: "#/auth", className: "btn btn-secondary btn-lg", text: "Demo Sign In" })
        ),
        el("p", {
          className: "hero-trust-note",
          text: "No real accounts, no broker sync, and no financial advice. Fictional sample data only.",
        })
      ),
      preview
    )
  );

  const featuresSection = el("section", { className: "section-block" },
    el("div", { className: "container" },
      el("div", { className: "section-heading" },
        el("span", { className: "section-eyebrow", text: "Core Capabilities" }),
        el("h2", { className: "section-title", text: "Everything beginners need to practice structured review" }),
        el("p", { className: "section-desc", text: "Focused tools designed around clarity, honest labels, and repeatable learning habits." })
      ),
      el("div", { className: "feature-grid feature-grid-3" },
        FEATURES_LIST.map((f) =>
          el("article", { className: "card" },
            el("span", { className: "badge", style: "margin-bottom: var(--space-3);", text: f.badge }),
            el("h3", { style: "font-size: var(--text-lg); margin-bottom: var(--space-2);", text: f.title }),
            el("p", { style: "color: var(--text-muted); font-size: var(--text-sm); margin: 0;", text: f.desc })
          )
        )
      )
    )
  );

  const howSection = el("section", { className: "section-block" },
    el("div", { className: "container" },
      el("div", { className: "section-heading" },
        el("span", { className: "section-eyebrow", text: "How It Works" }),
        el("h2", { className: "section-title", text: "Three simple steps to better study habits" })
      ),
      el("div", { className: "feature-grid feature-grid-3" },
        HOW_STEPS.map((s) =>
          el("article", { className: "card" },
            el("div", { className: "step-badge", text: s.step }),
            el("h3", { style: "font-size: var(--text-lg); margin-bottom: var(--space-2);", text: s.title }),
            el("p", { style: "color: var(--text-muted); font-size: var(--text-sm); margin: 0;", text: s.desc })
          )
        )
      )
    )
  );

  const benefitsSection = el("section", { className: "section-block" },
    el("div", { className: "container" },
      el("div", { className: "card", style: "padding: var(--space-8);" },
        el("div", { className: "section-heading", style: "margin-bottom: var(--space-6);" },
          el("span", { className: "section-eyebrow", text: "Why Beginners Choose Simulation" }),
          el("h2", { className: "section-title", text: "Clarity over hype, reflection over guesswork" }),
          el("p", { className: "section-desc", text: "Every number is documented, every calculation handles edge cases cleanly, and your practice records stay private on your own device." })
        ),
        el("div", { className: "feature-grid" },
          el("div", {},
            el("h3", { style: "font-size: var(--text-base); margin-bottom: var(--space-2);", text: "Learn consistent record-keeping" }),
            el("p", { style: "color: var(--text-muted); font-size: var(--text-sm); margin: 0;", text: "Develop the habit of writing down why a scenario was logged and what you learned—before worrying about complex tools." })
          ),
          el("div", {},
            el("h3", { style: "font-size: var(--text-base); margin-bottom: var(--space-2);", text: "Safe sandbox with instant reset" }),
            el("p", { style: "color: var(--text-muted); font-size: var(--text-sm); margin: 0;", text: "Experiment freely with entries, edits, filters, and notes, then restore the sample dataset whenever you want a fresh start." })
          )
        ),
        el("div", { style: "margin-top: var(--space-6);" },
          el("a", { href: "#/app/journal", className: "btn btn-primary", text: "Try Adding a Simulated Entry" })
        )
      )
    )
  );

  const faqSection = el("section", { className: "section-block" },
    el("div", { className: "container" },
      el("div", { className: "section-heading" },
        el("span", { className: "section-eyebrow", text: "FAQ" }),
        el("h2", { className: "section-title", text: "Common questions about the prototype" })
      ),
      createFaqAccordion(FAQ_ITEMS)
    )
  );

  return renderPublicLayout("/", el("div", {}, hero, featuresSection, howSection, benefitsSection, faqSection));
}

export function renderFeaturesPage() {
  const node = el("div", { className: "container" },
    el("div", { className: "page-hero" },
      el("span", { className: "section-eyebrow", text: "Features" }),
      el("h1", { className: "section-title", text: "Educational tools built for clarity" }),
      el("p", { className: "section-desc", text: "Version 1 focuses on the core end-to-end learning loop: log scenarios, review history, track calendar consistency, and write study notes." })
    ),
    el("div", { className: "feature-grid feature-grid-3" },
      FEATURES_LIST.map((f) =>
        el("article", { className: "card" },
          el("span", { className: "badge badge-demo", style: "margin-bottom: var(--space-3);", text: f.badge }),
          el("h2", { style: "font-size: var(--text-lg); margin-bottom: var(--space-2);", text: f.title }),
          el("p", { style: "color: var(--text-muted); font-size: var(--text-sm); margin: 0;", text: f.desc })
        )
      )
    ),
    el("div", { style: "margin-top: var(--space-8);" },
      el("a", { href: "#/app/overview", className: "btn btn-primary", text: "Launch Demo Dashboard" })
    )
  );
  return renderPublicLayout("/features", node);
}

export function renderHowItWorksPage() {
  const node = el("div", { className: "container" },
    el("div", { className: "page-hero" },
      el("span", { className: "section-eyebrow", text: "How It Works" }),
      el("h1", { className: "section-title", text: "From first sample entry to repeatable review" }),
      el("p", { className: "section-desc", text: "Follow three lightweight steps inside the local simulation workspace." })
    ),
    el("div", { className: "feature-grid feature-grid-3" },
      HOW_STEPS.map((s) =>
        el("article", { className: "card" },
          el("div", { className: "step-badge", text: s.step }),
          el("h2", { style: "font-size: var(--text-lg); margin-bottom: var(--space-2);", text: s.title }),
          el("p", { style: "color: var(--text-muted); font-size: var(--text-sm); margin: 0;", text: s.desc })
        )
      )
    ),
    el("div", { className: "notice-banner", style: "margin-top: var(--space-8);" },
      el("span", { text: "Ready to explore? Open the dashboard to inspect the starter DEMO-USD entries or log your own." }),
      el("a", { href: "#/app/overview", className: "btn btn-primary btn-sm", text: "Open Dashboard" })
    )
  );
  return renderPublicLayout("/how-it-works", node);
}

export function renderAboutPage() {
  const node = el("div", { className: "container" },
    el("div", { className: "page-hero" },
      el("span", { className: "section-eyebrow", text: "About TradePilot" }),
      el("h1", { className: "section-title", text: "Designed strictly for learning and reflection" }),
      el("p", { className: "section-desc", text: "TradePilot is an educational, simulation-only journal built with Vanilla HTML, CSS, and JavaScript." })
    ),
    el("div", { className: "feature-grid" },
      el("article", { className: "card" },
        el("h2", { style: "font-size: var(--text-lg); margin-bottom: var(--space-3);", text: "Our Educational Boundaries" }),
        el("ul", { style: "color: var(--text-secondary); font-size: var(--text-sm); padding-left: 1.2rem; margin: 0; display: grid; gap: 8px;" },
          el("li", { text: "Uses fictional sample data and simulated DEMO-USD balances only." }),
          el("li", { text: "Never connects to brokers, exchanges, or payment providers." }),
          el("li", { text: "Never provides buy/sell signals or personalized financial advice." }),
          el("li", { text: "Never implies that simulated outcomes predict real-world results." })
        )
      ),
      el("article", { className: "card" },
        el("h2", { style: "font-size: var(--text-lg); margin-bottom: var(--space-3);", text: "Level 1 Local Prototype" }),
        el("p", { style: "color: var(--text-secondary); font-size: var(--text-sm); margin-bottom: var(--space-4);", text: "All records remain inside your current browser's localStorage. No sensitive personal or financial information is collected." }),
        el("a", { href: "#/app/settings", className: "btn btn-secondary btn-sm", text: "View Settings & Disclaimer" })
      )
    )
  );
  return renderPublicLayout("/about", node);
}

export function renderFaqPage() {
  const node = el("div", { className: "container" },
    el("div", { className: "page-hero" },
      el("span", { className: "section-eyebrow", text: "Frequently Asked Questions" }),
      el("h1", { className: "section-title", text: "Answers about how TradePilot works" }),
      el("p", { className: "section-desc", text: "Everything you should know about this Level 1 educational simulation prototype." })
    ),
    createFaqAccordion(FAQ_ITEMS)
  );
  return renderPublicLayout("/faq", node);
}

export function renderContactPage() {
  const feedbackBox = el("div", { hidden: true });
  const nameInput = el("input", { id: "contact-name", name: "name", type: "text", className: "form-control", placeholder: "Your name" });
  const emailInput = el("input", { id: "contact-email", name: "email", type: "email", className: "form-control", placeholder: "you@example.com" });
  const msgInput = el("textarea", { id: "contact-message", name: "message", className: "form-control", placeholder: "Share prototype feedback or a learning suggestion..." });

  const form = el("form", {
    className: "card stack-md",
    style: "max-width: 640px;",
    novalidate: true,
    onSubmit: (e) => {
      e.preventDefault();
      const name = nameInput.value.trim();
      const email = emailInput.value.trim();
      const message = msgInput.value.trim();

      if (name.length < 2 || !email.includes("@") || message.length < 5) {
        feedbackBox.className = "form-error-summary";
        feedbackBox.textContent = "Please provide a name (2+ chars), valid email format, and a message (5+ chars).";
        feedbackBox.hidden = false;
        return;
      }

      feedbackBox.className = "notice-banner";
      feedbackBox.textContent = "Prototype validation succeeded. No message was transmitted because this is a local-only demo.";
      feedbackBox.hidden = false;
      form.reset();
      showToast("Prototype contact form validated (not sent).", "info");
    },
  },
    el("div", { className: "notice-banner notice-warning" },
      el("span", { text: "Prototype Contact Form — No message is sent or stored externally." })
    ),
    feedbackBox,
    el("div", { className: "form-field" },
      el("label", { className: "form-label", for: "contact-name", text: "Name" }),
      nameInput
    ),
    el("div", { className: "form-field" },
      el("label", { className: "form-label", for: "contact-email", text: "Email" }),
      emailInput
    ),
    el("div", { className: "form-field" },
      el("label", { className: "form-label", for: "contact-message", text: "Message" }),
      msgInput
    ),
    el("div", {},
      el("button", { type: "submit", className: "btn btn-primary", text: "Preview Submit (Local Only)" })
    )
  );

  const node = el("div", { className: "container" },
    el("div", { className: "page-hero" },
      el("span", { className: "section-eyebrow", text: "Contact" }),
      el("h1", { className: "section-title", text: "Send feedback (Prototype)" }),
      el("p", { className: "section-desc", text: "Test the local form validation flow. No messages leave your browser." })
    ),
    form
  );
  return renderPublicLayout("/contact", node);
}

export function renderAuthPage(navigate) {
  const state = store.getState();
  let mode = "signin";

  const nameInput = el("input", {
    id: "demo-learner-name",
    type: "text",
    className: "form-control",
    value: state.settings.learnerName,
    placeholder: "e.g., Alex Learner",
  });
  const errEl = el("p", { className: "field-error", hidden: true });

  const tabSignIn = el("button", {
    type: "button",
    className: "tab-btn",
    role: "tab",
    "aria-selected": "true",
    text: "Demo Sign In",
  });
  const tabCreate = el("button", {
    type: "button",
    className: "tab-btn",
    role: "tab",
    "aria-selected": "false",
    text: "Create Demo Profile",
  });

  const submitBtn = el("button", { type: "submit", className: "btn btn-primary", style: "width: 100%;", text: "Enter Demo Dashboard" });
  const subtitle = el("p", {
    style: "color: var(--text-muted); font-size: var(--text-sm);",
    text: "Demo-only entry screen: no passwords, real accounts, or external authentication are used.",
  });

  function switchTab(nextMode) {
    mode = nextMode;
    tabSignIn.setAttribute("aria-selected", String(mode === "signin"));
    tabCreate.setAttribute("aria-selected", String(mode === "create"));
    submitBtn.textContent = mode === "signin" ? "Enter Demo Dashboard" : "Start Fresh Demo Profile";
  }

  tabSignIn.addEventListener("click", () => switchTab("signin"));
  tabCreate.addEventListener("click", () => switchTab("create"));

  const form = el("form", {
    className: "stack-md",
    novalidate: true,
    onSubmit: (e) => {
      e.preventDefault();
      errEl.hidden = true;
      const res = store.updateSettings({ learnerName: nameInput.value });
      if (!res.ok) {
        errEl.textContent = res.error;
        errEl.hidden = false;
        return;
      }
      showToast(`Entered DEMO workspace as ${nameInput.value.trim()}.`, "success");
      navigate("/app/overview");
    },
  },
    el("div", { className: "form-field" },
      el("label", { className: "form-label", for: "demo-learner-name", text: "Demo Display Name" }),
      nameInput,
      el("span", { className: "form-hint", text: "Stored locally in this browser only." }),
      errEl
    ),
    submitBtn
  );

  const card = el("div", { className: "container" },
    el("div", { className: "auth-wrap card stack-md" },
      el("span", { className: "badge badge-demo", style: "align-self: flex-start;", text: "DEMO / NO REAL AUTH" }),
      el("h1", { style: "font-size: var(--text-2xl); margin: 0;", text: "Access TradePilot Simulation" }),
      subtitle,
      el("div", { className: "tab-strip", role: "tablist", "aria-label": "Demo profile mode" }, tabSignIn, tabCreate),
      form
    )
  );

  return renderPublicLayout("/auth", card);
}
