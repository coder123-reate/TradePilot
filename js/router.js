"use strict";

/**
 * Hash-based router for static server compatibility (#/path).
 */
export function createRouter(routes, onRouteChange) {
  function parseHash() {
    const raw = window.location.hash || "#/";
    const withoutHash = raw.startsWith("#") ? raw.slice(1) : raw;
    const [pathPart] = withoutHash.split("?");
    const normalized = pathPart.startsWith("/") ? pathPart : `/${pathPart}`;
    return normalized === "" ? "/" : normalized;
  }

  function navigate(path) {
    const target = path.startsWith("/") ? `#${path}` : `#/${path}`;
    if (window.location.hash === target) {
      handleChange();
    } else {
      window.location.hash = target;
    }
  }

  function handleChange() {
    const path = parseHash();
    const match = routes.find((r) => r.path === path) || routes.find((r) => r.path === "*");
    onRouteChange(match, path);
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  window.addEventListener("hashchange", handleChange);

  return {
    start: handleChange,
    navigate,
    currentPath: parseHash,
  };
}
