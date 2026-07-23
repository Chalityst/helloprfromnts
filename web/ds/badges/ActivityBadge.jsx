import React from "react";
// Status badge capsule with dot (Figma "Activity Badge") — variants seen: ACTIVITY (green), EVENT (pink), team names
const badgePalettes = {
  green: { fg: "rgb(28,197,12)", bg: "rgb(209,255,205)" },
  pink: { fg: "rgb(255,42,127)", bg: "rgb(255,235,243)" },
  yellow: { fg: "rgb(230,192,39)", bg: "rgb(255,254,216)", dot: "rgb(230,192,39)" },
  purple: { fg: "rgb(93,15,162)", bg: "rgb(243,231,255)" },
  tangelo: { fg: "rgb(255,102,55)", bg: "rgb(255,214,201)", dot: "rgb(255,102,55)" },
  blue: { fg: "rgb(6,126,254)", bg: "rgb(229,243,253)" },
};
export function ActivityBadge({ label = "ACTIVITY", color = "green", style }) {
  const p = badgePalettes[color] ?? badgePalettes.green;
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 5, height: 28,
      padding: "0 12px 0 11px", borderRadius: "var(--radius-badge-pill)", background: p.bg,
      fontFamily: "var(--font-body)", fontWeight: 700, fontSize: "var(--text-badge)",
      letterSpacing: "1px", color: p.fg, textTransform: "uppercase", whiteSpace: "nowrap", ...style,
    }}>
      <span style={{ width: 6, height: 6, borderRadius: "50%", background: p.dot ?? p.fg, flexShrink: 0 }}></span>
      <span>{label}</span>
    </span>
  );
}
