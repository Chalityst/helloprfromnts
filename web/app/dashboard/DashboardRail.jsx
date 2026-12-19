"use client";
// Left icon rail shared by the dashboard screens (from the Dashboard templates:
// logo tile, then house / file-image / clipboard-list / users-round / cloudy).
// The active screen's icon sits on the raised white tile.
import React from "react";
import { useRouter } from "next/navigation";
import { AccountChips, ChangePasswordDialog } from "./AccountChips";
import { Glyph } from "./ui";
import { isAdmin } from "../../lib/api";

const ITEMS = [
  { key: "home", icon: "house", href: "/dashboard", label: "Dashboard home" },
  { key: "albums", icon: "file-image", href: "/dashboard/albums", label: "Albums" },
  { key: "activity", icon: "clipboard-list", href: "/dashboard/activity", label: "Activity log" },
  { key: "team", icon: "users-round", href: "/dashboard/team", label: "Photographers" },
  { key: "accounts", icon: "shield", href: "/dashboard/accounts", label: "Accounts (admin)", adminOnly: true },
  { key: "site", icon: "cloudy", href: "/", label: "Public site" },
];
// The template's icon positions: 82, 129, 178, 230, 282 — about 50px apart.
const itemTop = (i) => 82 + i * 50;

export function DashboardRail({ active, user }) {
  const router = useRouter();
  const items = ITEMS.filter((item) => !item.adminOnly || isAdmin(user));
  return (
    <nav aria-label="Dashboard" style={{ position: "absolute", left: 0, top: 0, width: 63, height: 1080 }}>
      <div style={{ position: "absolute", left: 9, top: 9, width: 46.648, height: 46.648, borderRadius: 6.54713, background: "rgb(255,251,253)", boxShadow: "inset 0 0 0 0.818px rgb(232,232,232)", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <img src="/assets/hello_logo.png" style={{ width: 32.736, height: 32.736 }} alt="HELLOPRFROMNTS" />
      </div>
      {items.map((item, i) => {
        const on = item.key === active;
        return (
          <button
            key={item.key}
            type="button"
            title={item.label}
            aria-label={item.label}
            aria-current={on ? "page" : undefined}
            onClick={() => !on && router.push(item.href)}
            style={{
              position: "absolute", left: 15, top: itemTop(i) - (on ? 5 : 0), width: 34, height: 34, padding: 0, border: 0, borderRadius: 3,
              background: on ? "#fff" : "transparent", boxShadow: on ? "0px 3px 4px -2px rgba(0,0,0,0.06)" : "none",
              display: "flex", alignItems: "center", justifyContent: "center",
              color: on ? "rgb(85,85,85)" : "rgb(172,168,168)", cursor: on ? "default" : "pointer",
            }}
          >
            <Glyph name={item.icon} size={24} />
          </button>
        );
      })}
    </nav>
  );
}

const Chevron = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="rgb(190,190,195)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flexShrink: 0 }}>
    <path d="m9 18 6-6-6-6" />
  </svg>
);

/**
 * "Dashboard › Albums › Sports Day". `crumb` is the current page's title, or a
 * list of steps: [{ label, href? }, …, { label, note? }] — the last is the page.
 */
function Breadcrumb({ crumb }) {
  const router = useRouter();
  const steps = [{ label: "Dashboard", href: "/dashboard" }, ...(Array.isArray(crumb) ? crumb : [{ label: crumb }])];
  return (
    <nav aria-label="Breadcrumb" style={{ position: "absolute", left: 99, top: 0, height: 48, display: "flex", alignItems: "center", gap: 8, fontSize: 14, whiteSpace: "nowrap" }}>
      {steps.map((s, i) => {
        const last = i === steps.length - 1;
        return (
          <React.Fragment key={i}>
            {i > 0 && <Chevron />}
            {last ? (
              <span aria-current="page" style={{ fontWeight: 600, color: "rgb(30,30,30)", maxWidth: 560, overflow: "hidden", textOverflow: "ellipsis" }}>
                {s.label}
                {s.note && <span style={{ marginLeft: 10, padding: "2px 8px", borderRadius: 9, background: "rgb(244,244,246)", fontSize: 11.5, fontWeight: 500, color: "rgb(130,130,130)" }}>{s.note}</span>}
              </span>
            ) : (
              <button type="button" className="crumb-link" onClick={() => router.push(s.href)} style={{ padding: "4px 6px", margin: "0 -6px", border: 0, borderRadius: 6, background: "none", fontFamily: "inherit", fontSize: 14, fontWeight: 500, color: "rgb(140,140,145)", cursor: "pointer" }}>
                {s.label}
              </button>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
}

/** Window card, rail, breadcrumb, account button and top hairline: the frame every dashboard screen shares. */
export function DashboardFrame({ active, crumb, user, children, hairline = true }) {
  return (
    <div style={{ position: "relative", width: 1920, height: 1080, background: "var(--bg-dashboard)", overflow: "hidden", fontFamily: "var(--font-body)" }}>
      <style>{`.crumb-link:hover { color: rgb(30,30,30) !important; background: rgb(245,245,247) !important; } .crumb-link:focus-visible { outline: 2px solid rgb(6,126,254); }`}</style>
      <div style={{ position: "absolute", left: 63, top: 2, width: 1837, height: 1070, borderRadius: "var(--radius-window-minimal)", background: "#fff", boxShadow: "var(--shadow-window)" }}></div>
      <DashboardRail active={active} user={user} />
      <Breadcrumb crumb={crumb} />
      {hairline && <div style={{ position: "absolute", left: 63, top: 48, width: 1837, height: 1, background: "rgb(238,238,238)" }}></div>}
      {children}
      <AccountChips user={user} />
      {/* An admin set this account's password: pick a new one before anything else. */}
      {user?.mustChangePassword && <ChangePasswordDialog forced />}
    </div>
  );
}
