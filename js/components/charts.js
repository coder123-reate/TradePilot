"use strict";

import { formatDemoCurrency } from "../utils.js";

const SVG_NS = "http://www.w3.org/2000/svg";

function svgEl(tag, attrs = {}) {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    node.setAttribute(k, String(v));
  }
  return node;
}

/**
 * Render an educational simulated balance curve as an accessible SVG chart.
 * @param {Array<{ label: string, date: string, delta: number, balance: number }>} series
 * @returns {SVGSVGElement}
 */
export function renderBalanceChart(series) {
  const width = 680;
  const height = 240;
  const padLeft = 68;
  const padRight = 22;
  const padTop = 22;
  const padBottom = 34;

  const chartW = width - padLeft - padRight;
  const chartH = height - padTop - padBottom;

  const svg = svgEl("svg", {
    viewBox: `0 0 ${width} ${height}`,
    class: "chart-svg",
    role: "img",
    "aria-label": "Educational simulated balance progression chart in DEMO-USD",
  });

  const defs = svgEl("defs");
  const grad = svgEl("linearGradient", { id: "tpAreaGrad", x1: "0", y1: "0", x2: "0", y2: "1" });
  grad.appendChild(svgEl("stop", { offset: "0%", "stop-color": "#14b8a6", "stop-opacity": "0.35" }));
  grad.appendChild(svgEl("stop", { offset: "100%", "stop-color": "#14b8a6", "stop-opacity": "0.02" }));
  defs.appendChild(grad);
  svg.appendChild(defs);

  const values = series.map((p) => p.balance);
  let minVal = Math.min(...values);
  let maxVal = Math.max(...values);
  if (minVal === maxVal) {
    minVal = Math.max(0, minVal - 100);
    maxVal = maxVal + 100;
  } else {
    const padding = (maxVal - minVal) * 0.14;
    minVal = Math.max(0, minVal - padding);
    maxVal = maxVal + padding;
  }

  const yFor = (val) => {
    const ratio = (val - minVal) / (maxVal - minVal || 1);
    return padTop + chartH - ratio * chartH;
  };

  const xFor = (idx) => {
    if (series.length <= 1) return padLeft + chartW / 2;
    return padLeft + (idx / (series.length - 1)) * chartW;
  };

  // Horizontal grid lines (3 ticks)
  const ticks = [minVal, (minVal + maxVal) / 2, maxVal];
  for (const tickVal of ticks) {
    const y = yFor(tickVal);
    svg.appendChild(svgEl("line", {
      x1: padLeft,
      y1: y,
      x2: width - padRight,
      y2: y,
      stroke: "rgba(148, 163, 184, 0.16)",
      "stroke-dasharray": "4 4",
    }));
    const label = svgEl("text", {
      x: padLeft - 8,
      y: y + 4,
      "text-anchor": "end",
      fill: "#94a3b8",
      "font-size": "11",
    });
    label.textContent = formatDemoCurrency(tickVal).replace(".00", "");
    svg.appendChild(label);
  }

  // Baseline dashed line at starting point
  const baseY = yFor(series[0].balance);
  svg.appendChild(svgEl("line", {
    x1: padLeft,
    y1: baseY,
    x2: width - padRight,
    y2: baseY,
    stroke: "rgba(45, 212, 191, 0.35)",
    "stroke-width": "1",
  }));

  if (series.length > 1) {
    const coords = series.map((pt, idx) => ({ x: xFor(idx), y: yFor(pt.balance), pt }));
    const lineD = coords.map((c, i) => `${i === 0 ? "M" : "L"} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`).join(" ");
    const areaD = `${lineD} L ${coords[coords.length - 1].x.toFixed(1)} ${(padTop + chartH).toFixed(1)} L ${coords[0].x.toFixed(1)} ${(padTop + chartH).toFixed(1)} Z`;

    svg.appendChild(svgEl("path", { d: areaD, fill: "url(#tpAreaGrad)" }));
    svg.appendChild(svgEl("path", {
      d: lineD,
      fill: "none",
      stroke: "#2dd4bf",
      "stroke-width": "2.5",
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
    }));

    for (const c of coords) {
      const circle = svgEl("circle", {
        cx: c.x.toFixed(1),
        cy: c.y.toFixed(1),
        r: "4.2",
        fill: "#0f161b",
        stroke: c.pt.delta < 0 ? "#fb7185" : "#2dd4bf",
        "stroke-width": "2",
      });
      const titleNode = svgEl("title");
      titleNode.textContent = `${c.pt.label} (${c.pt.date}): ${formatDemoCurrency(c.pt.balance)} DEMO-USD`;
      circle.appendChild(titleNode);
      svg.appendChild(circle);
    }
  } else {
    const cx = xFor(0);
    const cy = yFor(series[0].balance);
    svg.appendChild(svgEl("circle", { cx, cy, r: "5", fill: "#2dd4bf" }));
  }

  // X-axis start/end labels
  const startTxt = svgEl("text", {
    x: padLeft,
    y: height - 8,
    fill: "#94a3b8",
    "font-size": "11",
  });
  startTxt.textContent = series[0].label;
  svg.appendChild(startTxt);

  if (series.length > 1) {
    const endTxt = svgEl("text", {
      x: width - padRight,
      y: height - 8,
      "text-anchor": "end",
      fill: "#94a3b8",
      "font-size": "11",
    });
    endTxt.textContent = series[series.length - 1].date;
    svg.appendChild(endTxt);
  }

  return svg;
}
