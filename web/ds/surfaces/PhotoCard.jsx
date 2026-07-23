import React from "react";
import { Icon } from "../icons/Icon.jsx";
// Photo grid card (Figma Dashboard "Preview 1"): 261.9x207.5, thumb + filename + tiny Poppins metadata
export function PhotoCard({ filename = "DSCF0001", image, author = "Supawadee Muakdaeng", detections = "12", date = "22 July 2026", width = 261.915, style }) {
  const s = width / 261.915;
  return (
    <div style={{ position: "relative", width, height: 207.5 * s, fontFamily: "var(--font-compact)", ...style }}>
      <div style={{ position: "absolute", inset: 0, height: 196.22 * s, borderRadius: "var(--radius-photo-card)", background: "var(--surface-card)", boxShadow: "var(--shadow-photo-card)" }}></div>
      <div style={{ position: "absolute", left: 0, top: 0, width: "100%", height: 165.102 * s, borderRadius: `${6.915 * s}px ${6.915 * s}px 0 0`, background: "var(--surface-thumb)", overflow: "hidden" }}>
        {image ? <img src={image} alt={filename} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} /> : null}
      </div>
      <span style={{ position: "absolute", left: 10 * s, top: 170 * s, fontWeight: 600, fontSize: 11 * s, letterSpacing: "-0.5px", color: "var(--text-primary)" }}>{filename}</span>
      <span style={{ position: "absolute", left: 172 * s, top: 166 * s, display: "flex", alignItems: "center", gap: 2 * s, fontSize: 6 * s, color: "var(--text-muted)" }}>
        <Icon name="smile" size={7 * s} style={{ color: "var(--text-muted)" }} />{author}
      </span>
      <span style={{ position: "absolute", left: 172 * s, top: 176 * s, display: "flex", alignItems: "center", gap: 2 * s, fontSize: 6 * s, color: "var(--text-muted)" }}>
        <Icon name="file-down" size={7 * s} style={{ color: "var(--text-muted)" }} />{detections}
      </span>
      <span style={{ position: "absolute", left: 218 * s, top: 173 * s, fontSize: 6 * s, color: "var(--text-primary)" }}>{date}</span>
    </div>
  );
}
