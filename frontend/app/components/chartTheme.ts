// frontend/app/components/chartTheme.ts
// Shared Recharts styling so every chart in the app reads the same.
// Colours resolve from the CSS design tokens in globals.css.

// Categorical palette for multi-series / per-category charts.
export const CHART_PALETTE = [
  "#e63946", // crimson (accent)
  "#f59e0b", // amber
  "#3b82f6", // blue
  "#22c55e", // green
  "#a855f7", // violet
  "#14b8a6", // teal
];

// Axis tick styling (pass as `tick={chartAxisTick}`).
export const chartAxisTick = {
  fill: "var(--text-secondary)",
  fontSize: 11,
  fontFamily: "var(--font-mono)",
};

// Tooltip props bundle — spread into <Tooltip {...chartTooltip} />.
export const chartTooltip = {
  contentStyle: {
    background: "var(--bg-elevated)",
    border: "1px solid var(--border)",
    borderRadius: 10,
    color: "var(--text-primary)",
    fontSize: 12,
    fontFamily: "var(--font-sans)",
    boxShadow: "0 4px 16px rgba(0,0,0,0.35)",
    padding: "0.5rem 0.7rem",
  },
  itemStyle: { color: "var(--text-primary)", fontFamily: "var(--font-mono)" },
  labelStyle: { color: "var(--text-secondary)", fontWeight: 600, marginBottom: 2 },
} as const;
