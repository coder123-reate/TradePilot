"use strict";

import { el } from "../utils.js";

const PUBLIC_NAV = [
  { label: "Home", path: "/" },
  { label: "Features", path: "/features" },
  { label: "How It Works", path: "/how-it-works" },
  { label: "About", path: "/about" },
  { label: "FAQ", path: "/faq" },
  { label: "Contact", path: "/contact" },
];

export function createBrandMark() {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("width", "18");
  svg.setAttribute("height", "18");
  svg.setAttribute("fill", "none");
  svg.setAttribute("aria-hidden", "true");
  const path = document.createElementNS(ns, "path");
  path.setAttribute("d", "M4 16L9.5 10.5L13.5 13.5L20 7M16.5 7H20V10.5");
  path.setAttribute("stroke", "currentColor");
  path.setAttribute("stroke-width", "2.2");
  path.setAttribute("stroke-linecap", "round");
  path.setAttribute("stroke-linejoin", "round");
  svg.appendChild(path);
  return svg;
}

/**
 * Wrap any public page content with the DEMO ribbon, sticky public header, and footer.
 */
export function renderPublicLayout(currentPath, contentNode) {
  let mobileOpen = false;
  const drawer = el("div", { id: "public-mobile-drawer", className: "mobile-drawer", hidden: true });
  const menuBtn = el("button", {
    type: "button",
    className: "mobile-menu-btn",
    "aria-expanded": "false",
    "aria-controls": "public-mobile-drawer",
    "aria-label": "Toggle navigation menu",
    text: "☰",
    onClick: () => {
      mobileOpen = !mobileOpen;
      drawer.hidden = !mobileOpen;
      menuBtn.setAttribute("aria-expanded", String(mobileOpen));
      menuBtn.textContent = mobileOpen ? "✕" : "☰";
    },
  });

  const navLinksDesktop = PUBLIC_NAV.map((item) =>
    el("a", {
      href: `#${item.path}`,
      "aria-current": currentPath === item.path ? "page" : null,
      text: item.label,
    })
  );

  for (const item of PUBLIC_NAV) {
    drawer.appendChild(
      el("a", {
        href: `#${item.path}`,
        "aria-current": currentPath === item.path ? "page" : null,
        text: item.label,
        onClick: () => {
          mobileOpen = false;
          drawer.hidden = true;
          menuBtn.setAttribute("aria-expanded", "false");
        },
      })
    );
  }
  drawer.appendChild(
    el("div", { className: "mobile-drawer-actions" },
      el("a", { href: "#/auth", className: "btn btn-secondary", text: "Demo Sign In" }),
      el("a", { href: "#/app/overview", className: "btn btn-primary", text: "Open Demo Dashboard" })
    )
  );

  const ribbon = el("div", { className: "demo-ribbon" },
    el("strong", { text: "DEMO / SIMULATION MODE" }),
    " — Educational trading journal prototype. Fictional sample data & DEMO-USD only; no broker links or financial advice."
  );

  const header = el("header", { className: "public-header" },
    el("div", { className: "container public-header-inner" },
      el("a", { href: "#/", className: "brand-link" },
        el("span", { className: "brand-mark" }, createBrandMark()),
        el("span", { text: "TradePilot" }),
        el("span", { className: "badge badge-demo", text: "Demo" })
      ),
      el("nav", { className: "public-nav", "aria-label": "Primary navigation" }, navLinksDesktop),
      el("div", { className: "public-actions" },
        el("a", { href: "#/auth", className: "btn btn-ghost btn-sm", text: "Demo Sign In" }),
        el("a", { href: "#/app/overview", className: "btn btn-primary btn-sm", text: "Open Dashboard" })
      ),
      menuBtn
    ),
    drawer
  );

  const footer = el("footer", { className: "public-footer" },
    el("div", { className: "container" },
      el("div", { className: "footer-grid" },
        el("div", {},
          el("a", { href: "#/", className: "brand-link" },
            el("span", { className: "brand-mark" }, createBrandMark()),
            el("span", { text: "TradePilot" })
          ),
          el("p", {
            style: "color: var(--text-muted); font-size: var(--text-sm); margin-top: var(--space-3); max-width: 360px;",
            text: "An educational, simulation-only journal for beginners to practice structured market reflection using fictional DEMO-USD data.",
          })
        ),
        el("div", {},
          el("h3", { style: "font-size: var(--text-sm); margin-bottom: var(--space-3);", text: "Product" }),
          el("ul", { className: "footer-links" },
            el("li", {}, el("a", { href: "#/features", text: "Features" })),
            el("li", {}, el("a", { href: "#/how-it-works", text: "How It Works" })),
            el("li", {}, el("a", { href: "#/faq", text: "FAQ" })),
            el("li", {}, el("a", { href: "#/app/overview", text: "Demo Dashboard" }))
          )
        ),
        el("div", {},
          el("h3", { style: "font-size: var(--text-sm); margin-bottom: var(--space-3);", text: "Information" }),
          el("ul", { className: "footer-links" },
            el("li", {}, el("a", { href: "#/about", text: "About & Boundaries" })),
            el("li", {}, el("a", { href: "#/contact", text: "Contact (Prototype)" })),
            el("li", {}, el("a", { href: "#/auth", text: "Demo Sign In" }))
          )
        )
      ),
      el("div", { className: "footer-bottom" },
        el("span", { text: "© 2026 TradePilot Educational Prototype (Level 1 — Local Simulation)." }),
        el("span", { text: "Simulated figures do not predict real-world market outcomes." })
      )
    )
  );

  const main = el("main", { id: "main-content", tabindex: "-1" }, contentNode);
  return el("div", {}, ribbon, header, main, footer);
}
