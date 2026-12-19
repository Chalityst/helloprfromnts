"use client";
// HELLOPRFROMNTS — Dashboard › Accounts (admins only).
// There's no public sign-up: admins create every account here. Accounts are
// username-only; each gets a generated password, shown once, which the person
// replaces at their first sign-in. Admins can also reset a password (new one
// shown once; the account is signed out everywhere), disable / enable an
// account, and switch it between photographer and admin. The API refuses
// changes to your own role or status, and leaving no active admin.
import React from "react";
import { Stage } from "../../Stage";
import { createAccount, isAdmin, listAccounts, resetAccountPassword, updateAccount } from "../../../lib/api";
import { useEscape, useLoad, useRequireUser, useToast } from "../../../lib/hooks";
import { DashboardFrame } from "../DashboardRail";
import { Toast } from "../AccountChips";
import { C, Card, Glyph, fullTime, relativeTime } from "../ui";
import { LoadingLabel, Skeleton } from "../../Skeleton";

const X = 99;
const W = 1770;
const USERNAME = /^[a-z0-9_.]{3,32}$/;

const TH = { textAlign: "left", padding: "14px 16px 10px", fontWeight: 500, fontSize: 11.5, letterSpacing: "0.3px", textTransform: "uppercase", color: C.muted, borderBottom: `1px solid ${C.line}`, position: "sticky", top: 0, background: "#fff", zIndex: 1 };
const TD = { padding: "0 16px", height: 62, fontSize: 14, color: C.text, borderBottom: "1px solid rgb(245,245,247)", whiteSpace: "nowrap" };
const INPUT = { width: "100%", height: 42, boxSizing: "border-box", padding: "0 14px", borderRadius: 10, border: "1px solid rgb(228,228,232)", outline: "none", fontFamily: "var(--font-body)", fontSize: 15, color: C.ink, background: "#fff" };
const LABEL = { display: "block", marginBottom: 6, fontSize: 13, fontWeight: 500, color: "rgb(90,90,90)" };
const PRIMARY = { display: "inline-flex", alignItems: "center", gap: 7, height: 40, padding: "0 20px", border: 0, borderRadius: 1441, background: "rgb(255,78,143)", boxShadow: "0 4px 12px -4px rgba(255,78,143,0.55)", fontFamily: "var(--font-compact)", fontWeight: 600, fontSize: 14, color: "#fff", cursor: "pointer" };
const SMALL = { height: 32, padding: "0 12px", borderRadius: 8, border: `1px solid ${C.line}`, background: "#fff", fontFamily: "var(--font-body)", fontSize: 13, color: C.text, cursor: "pointer", whiteSpace: "nowrap" };

function Modal({ label, onClose, children, width = 460 }) {
  useEscape(onClose);
  return (
    <div onClick={onClose} style={{ position: "absolute", inset: 0, zIndex: 80, background: "rgba(20,20,20,0.35)", backdropFilter: "blur(3px)", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div role="dialog" aria-modal="true" aria-label={label} onClick={(e) => e.stopPropagation()} style={{ width, padding: 28, borderRadius: 20, background: "#fff", boxShadow: "0 24px 64px -12px rgba(0,0,0,0.35)", fontFamily: "var(--font-body)" }}>
        {children}
      </div>
    </div>
  );
}

function CreateDialog({ onClose, onCreated }) {
  const [form, setForm] = React.useState({ username: "", displayName: "", role: "PHOTOGRAPHER" });
  const [error, setError] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const username = form.username.trim().toLowerCase();
  const valid = USERNAME.test(username);

  const submit = async (e) => {
    e.preventDefault();
    if (!valid) return setError("Username: 3–32 characters, letters, digits, “_” and “.” only.");
    setBusy(true);
    setError("");
    try {
      onCreated(await createAccount({ username, displayName: form.displayName.trim() || username, role: form.role }));
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <Modal label="New account" onClose={onClose}>
      <form onSubmit={submit}>
        <h2 style={{ margin: 0, fontSize: 20, fontWeight: 600, color: C.ink }}>New account</h2>
        <p style={{ margin: "6px 0 18px", fontSize: 13.5, lineHeight: "20px", color: C.muted }}>A password is generated for you to hand over. They'll choose their own at first sign-in.</p>
        <label style={{ display: "block", marginBottom: 14 }}>
          <span style={LABEL}>Username</span>
          <input autoFocus autoComplete="off" autoCapitalize="none" spellCheck={false} value={form.username} onChange={(e) => setForm((f) => ({ ...f, username: e.target.value }))} placeholder="e.g. mali.s" style={{ ...INPUT, fontFamily: "var(--font-compact)" }} />
          <span style={{ display: "block", marginTop: 6, fontSize: 12, color: form.username && !valid ? C.red : C.faint }}>
            {form.username && username !== form.username.trim() ? `Saved as “${username}”. ` : ""}3–32 characters: letters, digits, “_” and “.”
          </span>
        </label>
        <label style={{ display: "block", marginBottom: 14 }}>
          <span style={LABEL}>Display name <span style={{ fontWeight: 400, color: C.faint }}>(shown on albums and teams)</span></span>
          <input value={form.displayName} maxLength={255} onChange={(e) => setForm((f) => ({ ...f, displayName: e.target.value }))} placeholder={username || "e.g. Mali S."} style={INPUT} />
        </label>
        <fieldset style={{ margin: 0, padding: 0, border: 0 }}>
          <legend style={LABEL}>Role</legend>
          <div style={{ display: "flex", gap: 10 }}>
            {[["PHOTOGRAPHER", "Photographer", "Albums, uploads, teams"], ["ADMIN", "Admin", "Everything, plus accounts"]].map(([value, title, hint]) => (
              <label key={value} style={{ flex: 1, display: "flex", gap: 10, alignItems: "flex-start", padding: "10px 12px", borderRadius: 12, border: `1.5px solid ${form.role === value ? "rgb(255,78,143)" : C.line}`, cursor: "pointer" }}>
                <input type="radio" name="role" value={value} checked={form.role === value} onChange={() => setForm((f) => ({ ...f, role: value }))} style={{ marginTop: 3, accentColor: "rgb(255,78,143)" }} />
                <span><span style={{ display: "block", fontSize: 14, fontWeight: 600, color: C.ink }}>{title}</span><span style={{ fontSize: 12, color: C.muted }}>{hint}</span></span>
              </label>
            ))}
          </div>
        </fieldset>
        <div role="alert" style={{ minHeight: 20, marginTop: 12, fontSize: 13, color: C.red }}>{error}</div>
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 6 }}>
          <button type="button" onClick={onClose} style={{ ...SMALL, height: 40, padding: "0 18px", borderRadius: 1441 }}>Cancel</button>
          <button type="submit" disabled={busy || !valid} style={{ ...PRIMARY, opacity: busy || !valid ? 0.55 : 1, cursor: busy ? "progress" : "pointer" }}>{busy ? "Creating…" : "Create account"}</button>
        </div>
      </form>
    </Modal>
  );
}

/** Shows a generated password once, with a copy button for "username + password". */
function PasswordReveal({ result, reset, onClose }) {
  const [copied, setCopied] = React.useState(false);
  const { account, password } = result;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`Username: ${account.username}\nPassword: ${password}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };
  return (
    <Modal label={reset ? "New password" : "Account created"} onClose={onClose}>
      <span style={{ width: 44, height: 44, borderRadius: 14, background: "rgb(230,246,235)", color: C.green, display: "inline-flex", alignItems: "center", justifyContent: "center" }}><Glyph name="check" size={24} /></span>
      <h2 style={{ margin: "14px 0 0", fontSize: 20, fontWeight: 600, color: C.ink }}>{reset ? `New password for ${account.displayName}` : `${account.displayName} can sign in now`}</h2>
      <p style={{ margin: "6px 0 18px", fontSize: 13.5, lineHeight: "20px", color: C.muted }}>
        Give them these details. <b style={{ color: C.text }}>The password is shown only this once</b>; they'll choose their own when they first sign in.
      </p>
      <div style={{ padding: "14px 16px", borderRadius: 14, background: "rgb(248,248,250)", boxShadow: `inset 0 0 0 1px ${C.line}`, fontFamily: "var(--font-compact)", fontSize: 15 }}>
        <div style={{ display: "flex", justifyContent: "space-between", padding: "4px 0" }}><span style={{ color: C.muted }}>Username</span><b style={{ color: C.ink }}>{account.username}</b></div>
        <div style={{ display: "flex", justifyContent: "space-between", padding: "4px 0" }}><span style={{ color: C.muted }}>Password</span><b style={{ color: C.ink, letterSpacing: "0.5px", userSelect: "all" }}>{password}</b></div>
      </div>
      <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 20 }}>
        <button type="button" onClick={copy} style={{ ...SMALL, height: 40, padding: "0 16px", borderRadius: 1441, display: "inline-flex", alignItems: "center", gap: 7 }}>
          <Glyph name={copied ? "check" : "copy"} size={16} />{copied ? "Copied" : "Copy both"}
        </button>
        <button type="button" onClick={onClose} style={PRIMARY}>Done</button>
      </div>
    </Modal>
  );
}

function Status({ a }) {
  const [label, color, bg] = a.disabled
    ? ["Disabled", C.red, "rgb(253,236,240)"]
    : a.mustChangePassword
      ? [a.lastLoginAt ? "Must set password" : "Not signed in yet", C.amber, "rgb(255,246,236)"]
      : ["Active", C.green, "rgb(230,246,235)"];
  return <span style={{ display: "inline-flex", alignItems: "center", gap: 6, height: 24, padding: "0 10px", borderRadius: 12, background: bg, fontSize: 12.5, fontWeight: 500, color }}><span style={{ width: 6, height: 6, borderRadius: "50%", background: color }} />{label}</span>;
}

export default function AccountsScreen() {
  const user = useRequireUser();
  const admin = isAdmin(user);
  const { data, error, reload } = useLoad(() => (admin ? listAccounts() : Promise.resolve(undefined)), [admin]);
  const [creating, setCreating] = React.useState(false);
  const [reveal, setReveal] = React.useState(null); // { result, reset }
  const [busyId, setBusyId] = React.useState(null);
  const [toast, flash] = useToast(3000);
  const accounts = data || [];

  const act = async (a, fn, message) => {
    setBusyId(a.id);
    try {
      await fn();
      if (message) flash(message);
      reload();
    } catch (err) {
      flash(err.message);
    } finally {
      setBusyId(null);
    }
  };
  const reset = (a) => {
    if (!window.confirm(`Reset the password of ${a.displayName} (@${a.username})? They'll be signed out everywhere and need the new password you give them.`)) return;
    act(a, async () => setReveal({ result: await resetAccountPassword(a.id), reset: true }));
  };
  const toggleDisabled = (a) => {
    if (!a.disabled && !window.confirm(`Disable ${a.displayName} (@${a.username})? They'll be signed out and can't sign in until you enable the account again. Their albums stay.`)) return;
    act(a, () => updateAccount(a.id, { disabled: !a.disabled }), a.disabled ? `Enabled @${a.username}` : `Disabled @${a.username}`);
  };
  const toggleRole = (a) => {
    const toAdmin = a.role !== "ADMIN";
    if (!window.confirm(toAdmin ? `Make ${a.displayName} an admin? Admins can create, reset and disable accounts.` : `Make ${a.displayName} a photographer (no account management)?`)) return;
    act(a, () => updateAccount(a.id, { role: toAdmin ? "ADMIN" : "PHOTOGRAPHER" }), toAdmin ? `@${a.username} is now an admin` : `@${a.username} is now a photographer`);
  };

  const active = accounts.filter((a) => !a.disabled).length;

  return (
    <Stage width={1920} height={1080}>
      <DashboardFrame active="accounts" crumb="Accounts" user={user}>
        <div style={{ position: "absolute", left: X, top: 62, width: W, display: "flex", alignItems: "flex-end", justifyContent: "space-between" }}>
          <div>
            <h1 style={{ margin: 0, fontFamily: "var(--font-compact)", fontWeight: 600, fontSize: 30, letterSpacing: "-0.6px", color: "rgb(0,0,0)" }}>Accounts</h1>
            <div style={{ marginTop: 6, fontSize: 14, color: error ? C.red : C.muted }}>
              {error ? error.message : user && !admin ? "Only admins can manage accounts." : data ? `${accounts.length} accounts · ${active} active · sign-in is by username; you create every account here` : <Skeleton inline w={300} h={12} />}
            </div>
          </div>
          {admin && <button type="button" onClick={() => setCreating(true)} style={PRIMARY}><Glyph name="plus" size={17} />New account</button>}
        </div>

        {user && !admin ? (
          <Card style={{ left: X, top: 140, width: W, height: 220, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10, color: C.muted, fontSize: 14 }}>
            <span style={{ width: 52, height: 52, borderRadius: 16, background: "rgb(244,244,246)", color: C.muted, display: "inline-flex", alignItems: "center", justifyContent: "center" }}><Glyph name="shield" size={26} /></span>
            <div style={{ fontWeight: 600, color: C.ink, fontSize: 15 }}>Admins only</div>
            <div>Ask an admin if you need an account created or a password reset.</div>
          </Card>
        ) : (
          <Card style={{ left: X, top: 140, width: W, height: 910, padding: "0 12px 12px", overflowY: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontFamily: "var(--font-body)" }}>
              <thead>
                <tr>
                  <th style={TH}>Account</th>
                  <th style={TH}>Role</th>
                  <th style={TH}>Status</th>
                  <th style={TH}>Created</th>
                  <th style={TH}>Last sign-in</th>
                  <th style={{ ...TH, textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {!data && !error && Array.from({ length: 6 }, (_, i) => (
                  <tr key={`sk${i}`} aria-hidden="true">
                    <td style={TD}><span style={{ display: "inline-flex", alignItems: "center", gap: 12 }}><Skeleton w={36} h={36} r={18} /><span style={{ display: "flex", flexDirection: "column", gap: 7 }}><Skeleton w={[130, 110, 150, 120, 140, 100][i]} h={13} /><Skeleton w={90} h={10} /></span></span></td>
                    <td style={TD}><Skeleton w={84} h={20} r={10} /></td>
                    <td style={TD}><Skeleton w={96} h={22} r={11} /></td>
                    <td style={TD}><Skeleton w={110} h={12} /></td>
                    <td style={TD}><Skeleton w={90} h={12} /></td>
                    <td style={TD}><Skeleton w={300} h={30} r={8} style={{ marginLeft: "auto" }} /></td>
                  </tr>
                ))}
                {!data && !error && <tr><td><LoadingLabel>Loading accounts…</LoadingLabel></td></tr>}
                {accounts.map((a) => {
                  const me = a.id === user?.id;
                  const busy = busyId === a.id;
                  return (
                    <tr key={a.id} style={{ opacity: a.disabled ? 0.6 : 1 }}>
                      <td style={TD}>
                        <span style={{ display: "inline-flex", alignItems: "center", gap: 12 }}>
                          <span style={{ width: 36, height: 36, borderRadius: "50%", background: a.role === "ADMIN" ? "rgb(240,237,255)" : "rgb(255,240,247)", color: a.role === "ADMIN" ? C.violet : C.pink, display: "inline-flex", alignItems: "center", justifyContent: "center", fontWeight: 600, fontSize: 15 }}>
                            {a.displayName.slice(0, 1).toUpperCase()}
                          </span>
                          <span>
                            <span style={{ fontWeight: 600, color: C.ink }}>{a.displayName}</span>
                            {me && <span style={{ marginLeft: 8, fontSize: 12, color: C.muted }}>you</span>}
                            <span style={{ display: "block", fontFamily: "var(--font-compact)", fontSize: 12.5, color: C.muted }}>@{a.username}</span>
                          </span>
                        </span>
                      </td>
                      <td style={TD}>
                        <span style={{ display: "inline-flex", alignItems: "center", gap: 6, height: 22, padding: "0 9px", borderRadius: 11, background: a.role === "ADMIN" ? "rgb(240,237,255)" : "rgb(244,244,246)", fontSize: 12, fontWeight: 600, color: a.role === "ADMIN" ? C.violet : C.text }}>
                          {a.role === "ADMIN" && <Glyph name="shield" size={13} />}{a.role === "ADMIN" ? "Admin" : "Photographer"}
                        </span>
                      </td>
                      <td style={TD}><Status a={a} /></td>
                      <td style={{ ...TD, color: C.muted }} title={fullTime(a.createdAt)}>{new Date(a.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</td>
                      <td style={{ ...TD, color: C.muted }} title={a.lastLoginAt ? fullTime(a.lastLoginAt) : undefined}>{a.lastLoginAt ? relativeTime(a.lastLoginAt) : "Never"}</td>
                      <td style={{ ...TD, textAlign: "right" }}>
                        {me ? (
                          <span style={{ fontSize: 12.5, color: C.faint }}>Change your password from the account menu</span>
                        ) : (
                          <span style={{ display: "inline-flex", gap: 8, opacity: busy ? 0.5 : 1, pointerEvents: busy ? "none" : undefined }}>
                            <button type="button" onClick={() => reset(a)} style={SMALL}>Reset password</button>
                            <button type="button" onClick={() => toggleRole(a)} style={SMALL}>{a.role === "ADMIN" ? "Make photographer" : "Make admin"}</button>
                            <button type="button" onClick={() => toggleDisabled(a)} style={{ ...SMALL, color: a.disabled ? C.green : C.red, borderColor: a.disabled ? "rgb(200,235,210)" : "rgb(250,205,215)" }}>{a.disabled ? "Enable" : "Disable"}</button>
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </Card>
        )}

        {creating && (
          <CreateDialog
            onClose={() => setCreating(false)}
            onCreated={(result) => { setCreating(false); setReveal({ result, reset: false }); reload(); }}
          />
        )}
        {reveal && <PasswordReveal result={reveal.result} reset={reveal.reset} onClose={() => setReveal(null)} />}
        <Toast message={toast} />
      </DashboardFrame>
    </Stage>
  );
}
