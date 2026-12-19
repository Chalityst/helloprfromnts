"use client";
// Top-right account button shared by the dashboard screens: initial avatar, the
// signed-in photographer's name and a chevron. It opens a menu with who you're
// signed in as, shortcuts, and Log out. Closes on Escape, on a click outside,
// or after choosing an item.
import React from "react";
import { useRouter } from "next/navigation";
import { logout } from "../../lib/api";
import { useEscape } from "../../lib/hooks";
import { Skeleton } from "../Skeleton";

const ITEM = { display: "flex", alignItems: "center", width: "100%", height: 34, padding: "0 10px", border: 0, borderRadius: 7, background: "none", fontFamily: "var(--font-body)", fontSize: 13.5, color: "rgb(50,50,50)", textAlign: "left", cursor: "pointer" };

export function AccountChips({ user }) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  useEscape(() => setOpen(false), open);
  const go = (href) => { setOpen(false); router.push(href); };
  const initial = user?.displayName?.trim().slice(0, 1).toUpperCase() || "·";

  return (
    <>
      <style>{`
        .acct-btn:hover, .acct-btn[aria-expanded="true"] { background: rgb(246,246,248) !important; }
        .acct-btn:focus-visible, .acct-item:focus-visible { outline: 2px solid rgb(6,126,254); outline-offset: 1px; }
        .acct-item:hover { background: rgb(245,245,247) !important; }
      `}</style>
      <button
        type="button"
        className="acct-btn"
        aria-label={user ? `Account: ${user.displayName}` : "Account"}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        style={{ position: "absolute", right: 20, top: 7, height: 34, maxWidth: 320, display: "flex", alignItems: "center", gap: 9, padding: "0 10px 0 4px", border: 0, borderRadius: 17, background: "transparent", cursor: "pointer", fontFamily: "var(--font-body)" }}
      >
        <span style={{ width: 26, height: 26, flexShrink: 0, borderRadius: "50%", background: "linear-gradient(135deg, rgb(255,78,143), rgb(255,140,190))", color: "#fff", display: "inline-flex", alignItems: "center", justifyContent: "center", fontWeight: 600, fontSize: 12.5 }}>
          {initial}
        </span>
        <span style={{ fontSize: 13.5, fontWeight: 500, color: "rgb(50,50,50)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
          {user ? user.displayName : <Skeleton inline w={96} h={12} />}
        </span>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="rgb(150,150,150)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flexShrink: 0, transform: open ? "rotate(180deg)" : "none", transition: "transform .15s" }}>
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {open && (
        <>
          {/* Click-away layer */}
          <div onClick={() => setOpen(false)} style={{ position: "absolute", inset: 0, zIndex: 59 }} />
          <div role="menu" aria-label="Account" style={{ position: "absolute", right: 20, top: 46, zIndex: 60, width: 240, padding: 6, borderRadius: 12, background: "#fff", boxShadow: "0 16px 40px -12px rgba(0,0,0,0.28), inset 0 0 0 1px rgb(236,236,238)" }}>
            {user && (
              <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 10px 10px", marginBottom: 4, borderBottom: "1px solid rgb(240,240,242)" }}>
                <span style={{ width: 34, height: 34, borderRadius: "50%", background: "linear-gradient(135deg, rgb(255,78,143), rgb(255,140,190))", color: "#fff", display: "inline-flex", alignItems: "center", justifyContent: "center", fontWeight: 600, fontSize: 15 }}>{initial}</span>
                <span style={{ minWidth: 0 }}>
                  <span style={{ display: "block", fontSize: 14, fontWeight: 600, color: "rgb(27,27,27)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{user.displayName}</span>
                  <span style={{ display: "block", fontSize: 12, color: "rgb(150,150,150)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>@{user.username}</span>
                </span>
              </div>
            )}
            <button type="button" role="menuitem" className="acct-item" autoFocus onClick={() => go("/dashboard")} style={ITEM}>Dashboard</button>
            <button type="button" role="menuitem" className="acct-item" onClick={() => go("/dashboard/activity")} style={ITEM}>Activity log</button>
            <button type="button" role="menuitem" className="acct-item" onClick={() => go("/")} style={ITEM}>Public site</button>
            <div style={{ height: 1, margin: "4px 0", background: "rgb(240,240,242)" }} />
            <button type="button" role="menuitem" className="acct-item" onClick={() => { setOpen(false); logout(); router.replace("/login"); }} style={{ ...ITEM, color: "rgb(220,38,74)" }}>Log out</button>
          </div>
        </>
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
