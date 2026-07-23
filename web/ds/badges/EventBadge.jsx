import React from "react";
// Home-hero EVENT plate (Figma "Event Badge") — Poppins 600 centered on a pink plate
export function EventBadge({ label = "EVENT", style }) {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", padding: "7px 14px", borderRadius: 6.2517991065979, background: "var(--brand-pink-badge)", fontFamily: "var(--font-compact)", fontWeight: 600, fontSize: 29.279863357543945, lineHeight: "29px", color: "rgb(255,255,255)", whiteSpace: "nowrap", ...style }}>
      {label}
    </span>
  );
}
