"use client";
// Small building blocks shared by the dashboard screens: line icons the design
// system's icon set doesn't have (Lucide geometry, 24px grid, stroke), cards,
// change pills, and how audit events are labelled and timed.
import React from "react";
import { Icon } from "../../ds";

const LINE = {
  eye: <><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" /><circle cx="12" cy="12" r="3" /></>,
  download: <><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><path d="m7 10 5 5 5-5" /><path d="M12 15V3" /></>,
  image: <><rect width="18" height="18" x="3" y="3" rx="2" /><circle cx="9" cy="9" r="2" /><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" /></>,
  face: <><path d="M3 7V5a2 2 0 0 1 2-2h2" /><path d="M17 3h2a2 2 0 0 1 2 2v2" /><path d="M21 17v2a2 2 0 0 1-2 2h-2" /><path d="M7 21H5a2 2 0 0 1-2-2v-2" /><path d="M8 14s1.5 2 4 2 4-2 4-2" /><path d="M9 9h.01" /><path d="M15 9h.01" /></>,
  plus: <><path d="M5 12h14" /><path d="M12 5v14" /></>,
  arrow: <><path d="M7 7h10v10" /><path d="M7 17 17 7" /></>,
  login: <><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" /><path d="m10 17 5-5-5-5" /><path d="M15 12H3" /></>,
  alert: <><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" /><path d="M12 9v4" /><path d="M12 17h.01" /></>,
  trash: <><path d="M3 6h18" /><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" /><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" /></>,
  shield: <><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" /><path d="m9 12 2 2 4-4" /></>,
  copy: <><rect width="14" height="14" x="8" y="8" rx="2" ry="2" /><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" /></>,
  check: <><path d="M20 6 9 17l-5-5" /></>,
};

/** A line icon: one of LINE's names, else the design system's icon of that name. */
export function Glyph({ name, size = 18, strokeWidth = 1.8, style }) {
  if (!LINE[name]) return <Icon name={name} size={size} style={style} />;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ display: "block", flexShrink: 0, ...style }}>
      {LINE[name]}
    </svg>
  );
}

export const C = {
  ink: "rgb(27,27,27)",
  text: "rgb(70,70,70)",
  muted: "rgb(144,144,144)",
  faint: "rgb(185,185,185)",
  line: "rgb(236,236,238)",
  panel: "rgb(250,250,251)",
  pink: "rgb(255,60,140)",
  blue: "rgb(6,126,254)",
  green: "rgb(0,150,44)",
  red: "rgb(236,40,78)",
  amber: "rgb(214,120,0)",
  violet: "rgb(124,104,238)",
};

/** White card with the dashboard's hairline border. */
export function Card({ style, children, ...rest }) {
  return (
    <section style={{ position: "absolute", boxSizing: "border-box", borderRadius: 18, background: "#fff", boxShadow: `inset 0 0 0 1px ${C.line}, 0 1px 2px rgba(0,0,0,0.03)`, ...style }} {...rest}>
      {children}
    </section>
  );
}

export function CardHeader({ title, subtitle, right }) {
  return (
    <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 16 }}>
      <div>
        <h2 style={{ margin: 0, fontWeight: 600, fontSize: 17, letterSpacing: "-0.3px", color: C.ink }}>{title}</h2>
        {subtitle && <div style={{ marginTop: 3, fontSize: 12.5, color: C.muted }}>{subtitle}</div>}
      </div>
      {right}
    </div>
  );
}

/** Text button that reads as a link ("View all →"). */
export function LinkButton({ onClick, children }) {
  return (
    <button type="button" onClick={onClick} style={{ display: "inline-flex", alignItems: "center", gap: 4, padding: "4px 2px", border: 0, background: "none", fontFamily: "inherit", fontSize: 13, fontWeight: 500, color: C.blue, cursor: "pointer", whiteSpace: "nowrap" }}>
      {children}<Glyph name="arrow" size={14} />
    </button>
  );
}

/** "+12%" / "-5%" / "new" / "0%" as a small coloured pill. */
export function Delta({ text }) {
  if (!text) return null;
  const down = text.startsWith("-");
  const flat = text === "0%";
  const color = flat ? C.muted : down ? C.red : C.green;
  const bg = flat ? "rgb(243,243,245)" : down ? "rgb(253,236,240)" : "rgb(230,246,235)";
  return <span title="Compared with the 7 days before" style={{ display: "inline-flex", alignItems: "center", height: 20, padding: "0 7px", borderRadius: 10, background: bg, fontSize: 11.5, fontWeight: 600, color }}>{text}</span>;
}

export function RoleBadge({ role }) {
  if (role === "viewer" || !role) return null;
  const owner = role === "owner";
  return (
    <span style={{ display: "inline-flex", alignItems: "center", height: 18, padding: "0 7px", borderRadius: 9, background: owner ? "rgb(255,236,245)" : "rgb(232,242,255)", fontSize: 10.5, fontWeight: 600, letterSpacing: "0.2px", color: owner ? "rgb(220,40,120)" : C.blue }}>
      {owner ? "Owner" : "Team"}
    </span>
  );
}

/** How each audit action is shown: short label, icon, colour. */
export const ACTIONS = {
  ACCOUNT_CREATED: { label: "Account", icon: "smile", color: C.blue },
  LOGIN: { label: "Sign-in", icon: "login", color: C.muted },
  LOGIN_FAILED: { label: "Failed sign-in", icon: "alert", color: C.red },
  ALBUM_CREATED: { label: "Album", icon: "file-image", color: C.green },
  ALBUM_UPDATED: { label: "Album", icon: "pen-line", color: C.violet },
  ALBUM_DELETED: { label: "Album", icon: "trash", color: C.red },
  MEMBER_ADDED: { label: "Team", icon: "users-round", color: C.green },
  MEMBER_REMOVED: { label: "Team", icon: "users-round", color: C.red },
  PHOTO_UPLOADED: { label: "Picture", icon: "image", color: C.green },
  PHOTO_DELETED: { label: "Picture", icon: "trash", color: C.red },
  ACCESS_DENIED: { label: "Refused", icon: "alert", color: C.amber },
  ACCOUNT_UPDATED: { label: "Account", icon: "shield", color: C.violet },
  PASSWORD_RESET: { label: "Password reset", icon: "shield", color: C.amber },
  PASSWORD_CHANGED: { label: "Password", icon: "shield", color: C.muted },
};
export const actionMeta = (action) => ACTIONS[action] || { label: action, icon: "clipboard-list", color: C.muted };

/** "just now", "5 min ago", "3 h ago", "yesterday 14:02", else "12 Dec 14:02". */
export function relativeTime(iso, now = Date.now()) {
  const t = new Date(iso);
  const s = Math.round((now - t.getTime()) / 1000);
  if (s < 45) return "just now";
  if (s < 3600) return `${Math.round(s / 60)} min ago`;
  const time = t.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
  const day = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const days = Math.round((day(new Date(now)) - day(t)) / 86400000);
  if (days === 0) return `${Math.round(s / 3600)} h ago`;
  if (days === 1) return `yesterday ${time}`;
  return `${t.toLocaleDateString("en-GB", { day: "numeric", month: "short" })} ${time}`;
}

export const fullTime = (iso) => new Date(iso).toLocaleString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", second: "2-digit" });

/** Round up to a 1/2/5 × 10ⁿ step so the axis reads cleanly. */
export function niceMax(v) {
  if (v <= 4) return 4;
  const p = 10 ** Math.floor(Math.log10(v));
  const n = v / p;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * p;
}

export const fmt = (n) => (n == null ? "…" : Number(n).toLocaleString());
