"use client";
// Left icon rail shared by the dashboard screens (from the Dashboard templates:
// logo tile, then house / file-image / clipboard-list / users-round / cloudy).
// The active screen's icon sits on the raised white tile.
import React from "react";
import { useRouter } from "next/navigation";
import { Icon } from "../../ds";
import { AccountChips } from "./AccountChips";

const ITEMS = [
  { key: "home", icon: "house", href: "/dashboard", label: "Dashboard home", top: 82 },
  { key: "albums", icon: "file-image", href: "/dashboard/albums", label: "Albums", top: 129 },
  { key: "activity", icon: "clipboard-list", href: "/dashboard/activity", label: "Activity log", top: 178 },
  { key: "team", icon: "users-round", href: "/dashboard/team", label: "Photographers", top: 230 },
  { key: "site", icon: "cloudy", href: "/", label: "Public site", top: 282 },
];

export function DashboardRail({ active }) {
  const router = useRouter();
  return (
    <nav aria-label="Dashboard" style={{ position: "absolute", left: 0, top: 0, width: 63, height: 1080 }}>
      <div style={{ position: "absolute", left: 9, top: 9, width: 46.648, height: 46.648, borderRadius: 6.54713, background: "rgb(255,251,253)", boxShadow: "inset 0 0 0 0.818px rgb(232,232,232)", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <img src="/assets/hello_logo.png" style={{ width: 32.736, height: 32.736 }} alt="HELLOPRFROMNTS" />
      </div>
      {ITEMS.map((item) => {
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
              position: "absolute", left: 15, top: item.top - (on ? 5 : 0), width: 34, height: 34, padding: 0, border: 0, borderRadius: 3,
              background: on ? "#fff" : "transparent", boxShadow: on ? "0px 3px 4px -2px rgba(0,0,0,0.06)" : "none",
              display: "flex", alignItems: "center", justifyContent: "center",
              color: on ? "rgb(85,85,85)" : "rgb(172,168,168)", cursor: on ? "default" : "pointer",
            }}
          >
            <Icon name={item.icon} size={24} />
          </button>
        );
      })}
    </nav>
  );
}

/** Window card, rail, sidebar chip, breadcrumb, account chips and top hairline: the frame every dashboard screen shares. */
export function DashboardFrame({ active, crumb, user, children, hairline = true }) {
  return (
    <div style={{ position: "relative", width: 1920, height: 1080, background: "var(--bg-dashboard)", overflow: "hidden", fontFamily: "var(--font-body)" }}>
      <div style={{ position: "absolute", left: 63, top: 2, width: 1837, height: 1070, borderRadius: "var(--radius-window-minimal)", background: "#fff", boxShadow: "var(--shadow-window)" }}></div>
      <DashboardRail active={active} />
      <div style={{ position: "absolute", left: 85, top: 17, width: 27, height: 17, borderRadius: 3.07691, boxShadow: "inset 0 0 0 1.538px rgb(166,166,166)" }}>
        <div style={{ position: "absolute", left: 3, top: 3, width: 2, height: 11, borderRadius: 0.44872, background: "rgb(130,130,130)" }}></div>
      </div>
      <div style={{ position: "absolute", left: 119, top: 5, fontFamily: "var(--font-dashboard)", fontSize: 15, lineHeight: "41.852px", letterSpacing: "-0.5px", color: "rgb(156,156,156)" }}>Index</div>
      <div style={{ position: "absolute", left: 196, top: 4, fontWeight: 500, fontSize: 14, lineHeight: "41.852px", letterSpacing: "-0.5px", color: "rgb(102,102,102)", whiteSpace: "nowrap" }}>{crumb}</div>
      {hairline && <div style={{ position: "absolute", left: 63, top: 48, width: 1837, height: 1, background: "rgb(238,238,238)" }}></div>}
      {children}
      <AccountChips user={user} />
    </div>
  );
}
