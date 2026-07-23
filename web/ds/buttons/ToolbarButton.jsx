import React from "react";
// Dashboard toolbar button (Figma "Select" / "Grid View" controls)
export function ToolbarButton({ label = "Select", filled = false, onClick, style }) {
  return (
    <button onClick={onClick} style={{
      display: "inline-flex", alignItems: "center", justifyContent: "center",
      padding: "7px 12px", borderRadius: "var(--radius-toolbar)", border: "none", cursor: "pointer",
      background: filled ? "var(--surface-toolbar-active)" : "var(--surface-toolbar)",
      boxShadow: filled ? "inset 0 0 0 0.5px rgb(208,208,208)" : "inset 0 0 0 0.5px var(--border-toolbar)",
      fontFamily: "var(--font-dashboard)", fontWeight: 400, fontSize: "var(--text-dash-sm)",
      color: filled ? "var(--text-on-dark)" : "var(--text-primary)", whiteSpace: "nowrap", ...style,
    }}>{label}</button>
  );
}
