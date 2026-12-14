"use client";
// Top-right account chips shared by the dashboard screens: the signed-in
// photographer's name, and the "⋯" chip, which opens a small menu to log out.
import React from "react";
import { useRouter } from "next/navigation";
import { logout } from "../../lib/api";
import { useEscape } from "../../lib/hooks";

const CHIP = { position: "absolute", top: 12, height: 26, borderRadius: 4, boxShadow: "inset 0 0 0 0.5px rgb(235,235,235), 0px -1px 4px 0px rgba(0,0,0,0.11)", background: "#fff" };

export function AccountChips({ user }) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  useEscape(() => setOpen(false), open);
  return (
    <>
      <div style={{ ...CHIP, right: 56, padding: "0 9px", display: "flex", alignItems: "center", fontFamily: "var(--font-dashboard)", fontSize: 11, color: "rgb(141,141,141)", whiteSpace: "nowrap" }}>
        {user ? user.displayName : "…"}
      </div>
      <div role="button" tabIndex={0} aria-label="Account menu" aria-expanded={open} onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && setOpen((v) => !v)} onClick={() => setOpen((v) => !v)} style={{ ...CHIP, left: 1849, width: 30, display: "flex", alignItems: "center", justifyContent: "center", gap: 3, cursor: "pointer" }}>
        {[0, 1, 2].map((i) => <span key={i} style={{ width: 3, height: 3, borderRadius: "50%", background: "rgb(141,141,141)" }}></span>)}
      </div>
      {open && (
        <div style={{ position: "absolute", right: 21, top: 44, zIndex: 60, minWidth: 160, padding: 6, borderRadius: 8, background: "#fff", boxShadow: "0px 12px 30px -10px rgba(0,0,0,0.25), inset 0 0 0 0.5px rgb(235,235,235)", fontFamily: "var(--font-dashboard)", fontSize: 12 }}>
          {user && <div style={{ padding: "6px 10px", color: "rgb(160,160,160)" }}>@{user.username}</div>}
          <div onClick={() => router.push("/")} style={{ padding: "6px 10px", borderRadius: 5, cursor: "pointer", color: "rgb(60,60,60)" }}>Public site</div>
          <div onClick={() => { logout(); router.replace("/login"); }} style={{ padding: "6px 10px", borderRadius: 5, cursor: "pointer", color: "rgb(236,40,78)" }}>Log out</div>
        </div>
      )}
    </>
  );
}

/** Dark pill toast, matching the Gallery template's pattern. */
export function Toast({ message, top = 1000 }) {
  if (!message) return null;
  return (
    <div style={{ position: "absolute", left: "50%", top, transform: "translateX(-50%)", padding: "12px 22px", borderRadius: 1441, background: "rgb(42,42,42)", color: "#fff", fontWeight: 500, fontSize: 14, whiteSpace: "nowrap", zIndex: 70 }}>{message}</div>
  );
}
