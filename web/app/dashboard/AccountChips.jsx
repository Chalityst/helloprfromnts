"use client";
// Top-right account button shared by the dashboard screens: initial avatar, the
// signed-in photographer's name and a chevron. It opens a menu with who you're
// signed in as, shortcuts, and Log out. Closes on Escape, on a click outside,
// or after choosing an item.
import React from "react";
import { useRouter } from "next/navigation";
import { MIN_PASSWORD, changePassword, logout } from "../../lib/api";
import { useEscape } from "../../lib/hooks";
import { Skeleton } from "../Skeleton";

const ITEM = { display: "flex", alignItems: "center", width: "100%", height: 34, padding: "0 10px", border: 0, borderRadius: 7, background: "none", fontFamily: "var(--font-body)", fontSize: 13.5, color: "rgb(50,50,50)", textAlign: "left", cursor: "pointer" };

export function AccountChips({ user }) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [changing, setChanging] = React.useState(false);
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
        style={{ position: "absolute", right: 24, top: 6, height: 36, maxWidth: 320, display: "flex", alignItems: "center", gap: 10, padding: "0 14px 0 6px", border: 0, borderRadius: 18, background: "transparent", cursor: "pointer", fontFamily: "var(--font-body)" }}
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
          <div role="menu" aria-label="Account" style={{ position: "absolute", right: 24, top: 46, zIndex: 60, width: 240, padding: 6, borderRadius: 12, background: "#fff", boxShadow: "0 16px 40px -12px rgba(0,0,0,0.28), inset 0 0 0 1px rgb(236,236,238)" }}>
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
            <button type="button" role="menuitem" className="acct-item" onClick={() => { setOpen(false); setChanging(true); }} style={ITEM}>Change password</button>
            <div style={{ height: 1, margin: "4px 0", background: "rgb(240,240,242)" }} />
            <button type="button" role="menuitem" className="acct-item" onClick={() => { setOpen(false); logout(); router.replace("/login"); }} style={{ ...ITEM, color: "rgb(220,38,74)" }}>Log out</button>
          </div>
        </>
      )}
      {changing && <ChangePasswordDialog onClose={() => setChanging(false)} />}
    </>
  );
}

const FIELD = { width: "100%", height: 42, boxSizing: "border-box", padding: "0 14px", borderRadius: 10, border: "1px solid rgb(228,228,232)", outline: "none", fontFamily: "var(--font-body)", fontSize: 15, color: "rgb(27,27,27)" };
const LABEL = { display: "block", marginBottom: 6, fontSize: 13, fontWeight: 500, color: "rgb(90,90,90)" };

/**
 * Change your own password. `forced`: the account's password was set by an
 * admin, so the dashboard shows this until a new one is chosen (no Cancel; Log
 * out is the only other way out). On success the session gets fresh tokens and
 * other sessions are signed out.
 */
export function ChangePasswordDialog({ forced = false, onClose }) {
  const router = useRouter();
  const [form, setForm] = React.useState({ current: "", next: "", again: "" });
  const [error, setError] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [done, setDone] = React.useState(false);
  useEscape(() => !forced && onClose?.(), !forced);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    if (form.next.length < MIN_PASSWORD) return setError(`Use at least ${MIN_PASSWORD} characters.`);
    if (form.next !== form.again) return setError("The two new passwords don't match.");
    setBusy(true);
    setError("");
    try {
      await changePassword(form.current, form.next);
      setDone(true);
      if (!forced) setTimeout(() => onClose?.(), 1200);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <div onClick={forced ? undefined : onClose} style={{ position: "absolute", inset: 0, zIndex: 90, background: "rgba(20,20,20,0.4)", backdropFilter: "blur(4px)", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <form role="dialog" aria-modal="true" aria-labelledby="pw-title" onClick={(e) => e.stopPropagation()} onSubmit={submit} style={{ width: 440, padding: 28, borderRadius: 20, background: "#fff", boxShadow: "0 24px 64px -12px rgba(0,0,0,0.35)", fontFamily: "var(--font-body)" }}>
        <h2 id="pw-title" style={{ margin: 0, fontSize: 20, fontWeight: 600, color: "rgb(20,20,20)" }}>{forced ? "Choose your own password" : "Change password"}</h2>
        <p style={{ margin: "6px 0 18px", fontSize: 13.5, lineHeight: "20px", color: "rgb(130,130,130)" }}>
          {forced
            ? "Your administrator gave you a temporary password. Pick a new one to continue."
            : "You'll stay signed in here; other devices will be signed out."}
        </p>
        {done ? (
          <div role="status" style={{ padding: "14px 16px", borderRadius: 12, background: "rgb(230,246,235)", color: "rgb(0,120,40)", fontSize: 14, fontWeight: 500 }}>Password changed.</div>
        ) : (
          <>
            <label style={{ display: "block", marginBottom: 14 }}>
              <span style={LABEL}>{forced ? "Temporary password" : "Current password"}</span>
              <input type="password" autoComplete="current-password" autoFocus value={form.current} onChange={set("current")} style={FIELD} />
            </label>
            <label style={{ display: "block", marginBottom: 14 }}>
              <span style={LABEL}>New password <span style={{ fontWeight: 400, color: "rgb(160,160,160)" }}>({MIN_PASSWORD}+ characters)</span></span>
              <input type="password" autoComplete="new-password" value={form.next} onChange={set("next")} style={FIELD} />
            </label>
            <label style={{ display: "block" }}>
              <span style={LABEL}>New password again</span>
              <input type="password" autoComplete="new-password" value={form.again} onChange={set("again")} style={FIELD} />
            </label>
            <div role="alert" style={{ minHeight: 20, marginTop: 10, fontSize: 13, color: "rgb(220,38,74)" }}>{error}</div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 8 }}>
              {forced ? (
                <button type="button" onClick={() => { logout(); router.replace("/login"); }} style={{ height: 40, padding: "0 16px", border: 0, background: "none", fontFamily: "inherit", fontSize: 14, color: "rgb(130,130,130)", cursor: "pointer" }}>Log out</button>
              ) : (
                <button type="button" onClick={onClose} style={{ height: 40, padding: "0 18px", borderRadius: 1441, border: "1px solid rgb(232,232,232)", background: "#fff", fontFamily: "inherit", fontSize: 14, color: "rgb(60,60,60)", cursor: "pointer" }}>Cancel</button>
              )}
              <button type="submit" disabled={busy || !form.current || !form.next || !form.again} style={{ marginLeft: "auto", height: 40, padding: "0 22px", borderRadius: 1441, border: 0, background: "rgb(255,78,143)", fontFamily: "inherit", fontSize: 14, fontWeight: 600, color: "#fff", cursor: busy ? "progress" : "pointer", opacity: busy || !form.current || !form.next || !form.again ? 0.55 : 1 }}>
                {busy ? "Saving…" : "Save password"}
              </button>
            </div>
          </>
        )}
      </form>
    </div>
  );
}

/** Dark pill toast, matching the Gallery template's pattern. */
export function Toast({ message, top = 1000 }) {
  if (!message) return null;
  return (
    <div style={{ position: "absolute", left: "50%", top, transform: "translateX(-50%)", padding: "12px 22px", borderRadius: 1441, background: "rgb(42,42,42)", color: "#fff", fontWeight: 500, fontSize: 14, whiteSpace: "nowrap", zIndex: 70 }}>{message}</div>
  );
}
