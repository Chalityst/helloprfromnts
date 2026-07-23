import React from "react";
import { ActivityBadge } from "../badges/ActivityBadge.jsx";
// Album preview card (Figma Home "Preview 1-4"): 46px radius, big offset shadow, image top, badges + title + description
export function AlbumCard({ title = "Upcoming.", description = "Waiting for upcoming albums for preview.", image, badges = [], upcoming = false, width = 668, style }) {
  const h = width * (767.551 / 668), imgH = width * (509.296 / 668);
  return (
    <div style={{ position: "relative", width, height: h, borderRadius: "var(--radius-album-card)", background: "var(--surface-card)", boxShadow: "var(--shadow-album-card)", overflow: "hidden", ...style }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: "100%", height: imgH, background: "var(--tint-pink-card)", borderRadius: "var(--radius-album-card)", overflow: "hidden" }}>
        {image ? <img src={image} alt={title} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} /> : null}
      </div>
      {upcoming ? (
        <div style={{ position: "absolute", left: width * 0.058, bottom: h * 0.11 }}>
          <div style={{ fontFamily: "var(--font-display)", fontSize: 64, lineHeight: 1, color: "var(--text-disabled)", letterSpacing: "1px" }}>{title}</div>
          <div style={{ marginTop: 14, fontFamily: "var(--font-body)", fontSize: "var(--text-body-lg)", lineHeight: "34.093px", color: "var(--text-body-secondary)" }}>{description}</div>
        </div>
      ) : (
        <div style={{ position: "absolute", left: width * 0.058, right: width * 0.058, top: imgH + width * 0.045 }}>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
            {badges.map((b, i) => <ActivityBadge key={i} label={b.label} color={b.color} />)}
          </div>
          <div style={{ fontFamily: "var(--font-body)", fontWeight: 700, fontSize: "var(--text-title)", letterSpacing: "1px", color: "var(--text-primary)", whiteSpace: "nowrap" }}>{title}</div>
          <div style={{ marginTop: 12, fontFamily: "var(--font-body)", fontSize: "var(--text-body-lg)", lineHeight: "34.093px", color: "var(--text-body-secondary)" }}>{description}</div>
        </div>
      )}
    </div>
  );
}
