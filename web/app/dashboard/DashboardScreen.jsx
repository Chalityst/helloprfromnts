"use client";
// HELLOPRFROMNTS — Dashboard Minimal + Upload (Figma Dashboard_Minimal_*, 1920x1080)
import React from "react";
import { Stage } from "../Stage";
import { Icon, ToolbarButton, ActivityBadge, PhotoCard } from "../../ds";

function DashRail() {
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 63, height: 1080 }}>
      <div style={{ position: "absolute", left: 9, top: 9, width: 46.648, height: 46.648, borderRadius: "var(--radius-logo-chip)", background: "var(--surface-logo-chip)", boxShadow: "var(--stroke-logo-chip)", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <img src="/assets/hello_logo.png" style={{ width: 32.736, height: 32.736 }} alt="logo" />
      </div>
      <div style={{ position: "absolute", left: 20, top: 82, color: "rgb(172,168,168)" }}><Icon name="house" size={24} /></div>
      <div style={{ position: "absolute", left: 15, top: 124, width: 34, height: 34, borderRadius: 3, background: "#fff", boxShadow: "var(--shadow-nav-tile)", display: "flex", alignItems: "center", justifyContent: "center", color: "rgb(85,85,85)" }}><Icon name="file-image" size={24} /></div>
      <div style={{ position: "absolute", left: 21, top: 178, color: "rgb(172,168,168)" }}><Icon name="cloudy" size={24} /></div>
      <div style={{ position: "absolute", left: 21, top: 230, color: "rgb(172,168,168)" }}><Icon name="users-round" size={24} /></div>
      <div style={{ position: "absolute", left: 21, top: 282, color: "rgb(172,168,168)" }}><Icon name="clipboard-list" size={24} /></div>
    </div>
  );
}

function InfoRow({ k, children }) {
  return (
    <div style={{ display: "flex", alignItems: "center", fontFamily: "var(--font-dashboard)", fontSize: 19.65625, letterSpacing: "-0.819px", minHeight: 34 }}>
      <span style={{ width: 126, color: "var(--text-label)", flexShrink: 0 }}>{k}</span>
      <span style={{ color: "var(--text-dashboard)" }}>{children}</span>
    </div>
  );
}

function Assignee({ name }) {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 5, color: "var(--brand-pink-soft)", fontWeight: 500 }}>
      <span style={{ width: 29.484, height: 29.484, borderRadius: "50%", background: "var(--surface-avatar)", display: "inline-flex", alignItems: "center", justifyContent: "center", color: "rgb(183,183,183)" }}><Icon name="smile" size={22} /></span>{name}
    </span>
  );
}

export default function DashboardScreen() {
  const [upload, setUpload] = React.useState(false);
  const onToggleUpload = () => setUpload((v) => !v);
  const files = Array.from({ length: 20 }, (_, i) => "DSCF" + String(i + 1).padStart(4, "0"));
  return (
    <Stage width={1920} height={1080}>
      <div style={{ position: "relative", width: 1920, height: 1080, background: "var(--bg-dashboard)", overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 63, top: 2, width: 1837, height: 1070, borderRadius: "var(--radius-window-minimal)", background: "#fff", boxShadow: "var(--shadow-window)" }}></div>
        <DashRail />
        <div style={{ position: "absolute", left: 119, top: 16, fontFamily: "var(--font-dashboard)", fontSize: 15, letterSpacing: "-0.5px", color: "rgb(156,156,156)" }}>Index</div>
        <div style={{ position: "absolute", left: 196, top: 17, fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 14, letterSpacing: "-0.5px", color: "rgb(102,102,102)" }}>Albums / Dokkeaw Games 2026</div>
        <div style={{ position: "absolute", left: 1708, top: 12, height: 26, padding: "0 9px", display: "flex", alignItems: "center", borderRadius: 4, boxShadow: "var(--shadow-topbar-chip)", fontFamily: "var(--font-dashboard)", fontSize: 11, color: "rgb(141,141,141)" }}>Supawadee Muakdaeng</div>
        <div style={{ position: "absolute", left: 1849, top: 12, width: 30, height: 26, borderRadius: 4, boxShadow: "var(--shadow-topbar-chip)", display: "flex", alignItems: "center", justifyContent: "center", gap: 2 }}>
          {[0, 1, 2].map((i) => <span key={i} style={{ width: 3, height: 3, borderRadius: "50%", background: "rgb(141,141,141)" }}></span>)}
        </div>
        <div style={{ position: "absolute", left: 89, top: 79, width: 82, height: 82, borderRadius: "var(--radius-icon-tile)", background: "linear-gradient(230.356deg, rgb(6,126,254) 12.46%, rgb(6,126,254) 89.59%)", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff" }}>
          <Icon name="tree-palm" size={51} />
        </div>
        <div style={{ position: "absolute", left: 90, top: 176, width: 356 }}>
          <div style={{ fontFamily: "var(--font-body)", fontWeight: 300, fontSize: 19.65625, color: "rgb(180,180,180)" }}>#1</div>
          <div style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 32, letterSpacing: "-0.819px", color: "rgb(86,86,86)", margin: "10px 0 14px" }}>Dokkeaw Games 2026</div>
          <InfoRow k="Title ">Dokkeaw Games 2026</InfoRow>
          <InfoRow k="Date">22 July 2026</InfoRow>
          <div style={{ display: "flex", fontFamily: "var(--font-dashboard)", fontSize: 19.65625, letterSpacing: "-0.819px", margin: "6px 0" }}>
            <span style={{ width: 126, color: "var(--text-label)", flexShrink: 0, paddingTop: 4 }}>Assignee</span>
            <span style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <Assignee name="Supawadee Muakdaeng" /><Assignee name="Haifah Masau" /><Assignee name="Click Fada" />
            </span>
          </div>
          <div style={{ display: "flex", alignItems: "center", margin: "8px 0" }}>
            <span style={{ width: 126, fontFamily: "var(--font-dashboard)", fontSize: 19.65625, letterSpacing: "-0.819px", color: "var(--text-label)", flexShrink: 0 }}>Tag</span>
            <ActivityBadge label="ACTIVITY" color="green" />
          </div>
          <InfoRow k="Face Detections">{upload ? "0" : "12,002"}</InfoRow>
          <InfoRow k="Viewers">{upload ? "0 Views" : "10,000,000 Views"}</InfoRow>
          <InfoRow k="Status">Publish</InfoRow>
        </div>
        <div style={{ position: "absolute", left: 507, top: 55, display: "flex", gap: 10 }}>
          <ToolbarButton label="Grid View" />
          <ToolbarButton label="Select" filled />
          <ToolbarButton label="Select All" filled />
          <ToolbarButton label="Upload Pictures" filled onClick={onToggleUpload} />
        </div>
        {upload ? (
          <React.Fragment>
            <div style={{ position: "absolute", left: 1149, top: 95, width: 689, height: 392, borderRadius: 10, background: "var(--bg-canvas)", border: "1px dashed var(--border-upload)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 34, color: "rgb(153,153,153)" }}>
              <Icon name="hard-drive-download" size={56} />
              <span style={{ fontFamily: "var(--font-compact)", fontWeight: 600, fontSize: 16.32, color: "rgb(163,163,163)" }}>Drop your images here or Ctrl + V for pasting.</span>
            </div>
            <span style={{ position: "absolute", left: 1092, top: 524, fontFamily: "var(--font-ui)", fontWeight: 590, fontSize: 16.32, color: "rgb(147,147,147)" }}>Nothing here...</span>
          </React.Fragment>
        ) : (
          <div style={{ position: "absolute", left: 507, top: 108, width: 1370, display: "grid", gridTemplateColumns: "repeat(5, 261.915px)", gap: "12px 15px" }}>
            {files.map((f, i) => <PhotoCard key={f} filename={f} detections={String(8 + (i * 7) % 20)} />)}
          </div>
        )}
      </div>
    </Stage>
  );
}
