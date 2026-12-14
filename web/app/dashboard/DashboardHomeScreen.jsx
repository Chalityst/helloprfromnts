"use client";
// HELLOPRFROMNTS — Dashboard Home (logged-in landing).
// Ported verbatim from the Claude Design project's
// templates/dashboard-home/DashboardHome.dc.html (Figma Dashboard_Minimal_Showcase,
// 1920x1080).
//
// Numbers come from GET /api/stats/overview and cover the albums the signed-in
// photographer owns or is on the team of: views and downloads are counted per
// visitor by the public gallery; "Faces detected" from the face index; face
// searches are site-wide. The template's "Avg. view time" isn't tracked, so its
// slot shows face searches instead.
import React from "react";
import { useRouter } from "next/navigation";
import { Stage } from "../Stage";
import { Icon } from "../../ds";
import { listAlbums, listPhotographers, statsOverview, formatDate, percentChange, albumRole } from "../../lib/api";
import { useLoad, useRequireUser } from "../../lib/hooks";
import { DashboardFrame } from "./DashboardRail";

const counts = (series) => (series?.daily || []).map((d) => d.count);
const fmt = (n) => (n == null ? "…" : n.toLocaleString());
const deltaColor = (text) => (text.startsWith("-") ? "rgb(236,40,78)" : "rgb(0,150,44)");

/** Filled sparkline, matching the template's spark() helper. */
function Spark({ data, w, h, color, id }) {
  if (!data.length) return <svg width={w} height={h} />;
  const max = Math.max(...data);
  const min = Math.min(...data);
  const pt = (v, i) => `${(i / (data.length - 1)) * w},${h - ((v - min) / (max - min || 1)) * (h - 4) - 2}`;
  const line = data.map((v, i) => (i ? "L" : "M") + pt(v, i)).join(" ");
  return (
    <svg width={w} height={h} style={{ display: "block", overflow: "visible" }} aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity={0.2} />
          <stop offset="100%" stopColor={color} stopOpacity={0} />
        </linearGradient>
      </defs>
      <path d={`${line} L${w},${h} L0,${h} Z`} fill={`url(#${id})`} />
      <path d={line} fill="none" stroke={color} strokeWidth={1.8} strokeLinejoin="round" />
    </svg>
  );
}

/** Two-series line chart for the "See Everything at a Glance" card: daily views and downloads, 14 days. */
function GlanceChart({ views, downloads, days }) {
  const w = 448, h = 110;
  const max = Math.max(1, ...views, ...downloads) * 1.1;
  const n = Math.max(views.length, 2);
  const x = (i) => (i / (n - 1)) * w;
  const y = (v) => h - (v / max) * (h - 6) - 2;
  const line = (a) => a.map((v, i) => (i ? "L" : "M") + x(i) + "," + y(v)).join(" ");
  const label = (d) => new Date(d + "T00:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short" });
  return (
    <svg width={w} height={h + 14} style={{ display: "block", overflow: "visible" }} role="img" aria-label="Daily views and downloads over the last 14 days">
      {[0.33, 0.66, 1].map((f) => (
        <line key={f} x1={0} x2={w} y1={y(max * f * 0.9)} y2={y(max * f * 0.9)} stroke="rgb(240,240,240)" strokeWidth={1} />
      ))}
      {views.length > 0 && <path d={line(views)} fill="none" stroke="rgb(255,60,140)" strokeWidth={2} strokeLinejoin="round" />}
      {downloads.length > 0 && <path d={line(downloads)} fill="none" stroke="rgb(6,126,254)" strokeWidth={2} strokeLinejoin="round" />}
      {days.length > 0 && (
        <>
          <text x={0} y={h + 12} fontSize={10} fill="rgb(164,164,164)">{label(days[0])}</text>
          <text x={w} y={h + 12} fontSize={10} fill="rgb(164,164,164)" textAnchor="end">Today</text>
        </>
      )}
    </svg>
  );
}

function Avatar({ size = 18, style, title }) {
  return (
    <span title={title} style={{ width: 26, height: 26, borderRadius: "50%", background: "rgb(248,245,245)", boxShadow: "0 0 0 2px #fff", display: "inline-flex", alignItems: "center", justifyContent: "center", color: "rgb(183,183,183)", ...style }}>
      <Icon name="smile" size={size} />
    </span>
  );
}

function StatCard({ left, width, label, series, sparkW, color, id }) {
  const delta = series ? percentChange(series.last7Days, series.previous7Days) : "";
  return (
    <div style={{ position: "absolute", left, top: 82, width, height: 194, borderRadius: 16, background: "#fff", boxShadow: "inset 0 0 0 1px rgb(227,227,227)", boxSizing: "border-box", padding: 16 }}>
      <div style={{ fontSize: 12, fontWeight: 500, letterSpacing: "0.4px", textTransform: "uppercase", color: "rgb(144,144,144)" }}>{label}</div>
      <div style={{ marginTop: 8, display: "flex", alignItems: "baseline", gap: 6 }}>
        <span style={{ fontWeight: 600, fontSize: 26, letterSpacing: "-0.6px", color: "rgb(27,27,27)" }}>{fmt(series?.last7Days)}</span>
        <span style={{ fontSize: 11, fontWeight: 600, color: deltaColor(delta) }}>{delta}</span>
      </div>
      <div style={{ fontSize: 11, color: "rgb(164,164,164)", marginBottom: 10 }}>Last 7 days · {fmt(series?.allTime)} all time</div>
      <Spark data={counts(series)} w={sparkW} h={62} color={color} id={id} />
    </div>
  );
}

function AlbumTile({ image, title, place, date, onClick }) {
  return (
    <div role="link" tabIndex={0} aria-label={title} onClick={onClick} onKeyDown={(e) => e.key === "Enter" && onClick()} style={{ position: "relative", width: 343, height: 238, borderRadius: 18.0339, boxShadow: "inset 0 0 0 1px rgb(221,221,221)", overflow: "hidden", background: image ? `url(${image}) center / cover no-repeat` : "rgb(237,237,237)", cursor: "pointer" }}>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 78, background: "linear-gradient(180deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.92) 60%)" }}></div>
      <div style={{ position: "absolute", right: 12, bottom: 10, textAlign: "right" }}>
        <div style={{ fontFamily: "var(--font-compact)", fontWeight: 600, fontSize: 11, letterSpacing: "-0.5px", color: "rgb(0,0,0)" }}>{title}</div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 8, marginTop: 3, fontFamily: "var(--font-compact)", fontSize: 8, color: "rgb(0,0,0)" }}>
          <span>{place}</span><span>{date}</span>
        </div>
      </div>
    </div>
  );
}

function MiniStat({ label, value, delta }) {
  return (
    <div>
      <div style={{ fontSize: 11, color: "rgb(144,144,144)" }}>{label}</div>
      <div style={{ marginTop: 4, display: "flex", alignItems: "baseline", gap: 4 }}>
        <span style={{ fontWeight: 700, fontSize: 16, color: "rgb(27,27,27)" }}>{value}</span>
        {delta && <span style={{ fontSize: 10, fontWeight: 600, color: deltaColor(delta) }}>{delta}</span>}
      </div>
    </div>
  );
}

export default function DashboardHomeScreen() {
  const router = useRouter();
  const user = useRequireUser();
  const { data: albums } = useLoad(listAlbums, []);
  // Wait for the signed-in check before the signed-in endpoints, so a stale token is refreshed once, not twice.
  const { data: stats } = useLoad(() => (user ? statsOverview() : Promise.resolve(undefined)), [user?.id]);
  const { data: team } = useLoad(() => (user ? listPhotographers() : Promise.resolve(undefined)), [user?.id]);

  // "Latest Albums" shows the photographer's own albums (owned or on the team) first.
  const latest = React.useMemo(() => {
    const list = albums || [];
    const mine = list.filter((a) => albumRole(a, user) !== "viewer");
    return [...mine, ...list.filter((a) => !mine.includes(a))].slice(0, 5);
  }, [albums, user]);
  const firstName = user?.displayName.split(" ")[0] ?? "";

  const ready = stats ? stats.photos - stats.processing : 0;
  const pct = stats && stats.photos ? Math.round((ready / stats.photos) * 100) : 100;
  const status = !stats ? "…" : stats.processing ? "In Progress" : "Up to date";
  const others = (team || []).filter((p) => !p.isMe);

  return (
    <Stage width={1920} height={1080}>
      <DashboardFrame active="home" crumb="Showcases" user={user}>
        <h1 style={{ position: "absolute", left: 93, top: 66, margin: 0, fontFamily: "var(--font-compact)", fontWeight: 500, fontSize: 32, letterSpacing: "-0.5px", color: "rgb(0,0,0)" }}>Hello{firstName ? `, ${firstName}` : ""}</h1>

        {/* Current Status panel */}
        <div style={{ position: "absolute", left: 99, top: 132, width: 892, height: 144, borderRadius: 20, background: "rgb(249,249,250)", boxSizing: "border-box", padding: 24 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <span style={{ fontWeight: 600, fontSize: 18, color: "rgb(27,27,27)" }}>Current Status</span>
            <span onClick={() => router.push("/dashboard/team")} title="Photographers" style={{ display: "inline-flex", alignItems: "center", cursor: "pointer" }}>
              {others.slice(0, 2).map((p, i) => <Avatar key={p.id} title={p.displayName} style={i ? { marginLeft: -8 } : undefined} />)}
              {others.length > 2 && <span style={{ marginLeft: 6, fontSize: 12, fontWeight: 600, color: "rgb(100,100,100)" }}>+{others.length - 2}</span>}
            </span>
          </div>
          <div style={{ marginTop: 14, display: "flex", alignItems: "flex-start", gap: 28 }}>
            <div style={{ minWidth: 220 }}>
              <div style={{ fontSize: 13, color: "rgb(120,120,120)", marginBottom: 8 }}>Status</div>
              <span title={stats?.processing ? `${stats.processing} picture(s) still being processed` : "Every picture is processed"} style={{ position: "relative", display: "inline-flex", alignItems: "center", height: 34, borderRadius: 17, background: "rgb(240,240,242)", overflow: "hidden", padding: "0 14px" }}>
                <span style={{ position: "absolute", left: 0, top: 0, bottom: 0, background: "rgb(173,176,243)", width: `${pct}%` }}></span>
                <span style={{ position: "relative", fontWeight: 600, fontSize: 15, color: "#fff" }}>{status}</span>
                <span style={{ position: "relative", fontWeight: 600, fontSize: 15, color: "rgb(158,158,158)", marginLeft: 6 }}>/ {pct}%</span>
              </span>
            </div>
            <div style={{ width: 1, height: 52, background: "rgb(228,228,231)" }}></div>
            <div>
              <div style={{ fontSize: 13, color: "rgb(120,120,120)", marginBottom: 8 }}>Total Picture</div>
              <div style={{ fontWeight: 600, fontSize: 20, color: "rgb(27,27,27)" }}>{stats ? `${fmt(ready)} / ${fmt(stats.photos)}` : "…"}</div>
            </div>
            <div style={{ width: 1, height: 52, background: "rgb(228,228,231)" }}></div>
            <div>
              <div style={{ fontSize: 13, color: "rgb(120,120,120)", marginBottom: 8 }}>Your Albums</div>
              <div style={{ fontWeight: 600, fontSize: 20, color: "rgb(27,27,27)" }}>{fmt(stats?.albums)}</div>
            </div>
          </div>
        </div>

        {/* Top-right stat cards */}
        <StatCard left={1436} width={200} label="Total views" series={stats?.views} sparkW={168} color="rgb(255,60,140)" id="dhV" />
        <StatCard left={1652} width={218} label="Downloads" series={stats?.downloads} sparkW={186} color="rgb(6,126,254)" id="dhD" />

        {/* Latest Albums */}
        <div style={{ position: "absolute", left: 99, top: 296, width: 1770, height: 311, borderRadius: 20, background: "rgb(250,250,250)", boxShadow: "inset 0 0 0 1px rgb(248,242,242)" }}>
          <div style={{ position: "absolute", left: 22, top: 12, fontWeight: 600, fontSize: 20, letterSpacing: "-0.5px", color: "rgb(0,0,0)" }}>Latest Albums</div>
          <div style={{ position: "absolute", left: 15, top: 45, width: 1740, height: 1, background: "rgb(238,238,238)" }}></div>
          <div style={{ position: "absolute", left: 15, top: 58, display: "flex", gap: 10 }}>
            {latest.map((a) => (
              <AlbumTile key={a.id} image={a.coverPhotoUrl} title={a.title.toUpperCase()} place={`${a.photoCount} pictures`} date={formatDate(a.createdAt)} onClick={() => router.push(`/dashboard/album/${a.id}`)} />
            ))}
            {Array.from({ length: 5 - latest.length }, (_, i) => (
              <div key={i} style={{ width: 343, height: 238, borderRadius: 18.0339, background: "rgb(250,252,254)", boxShadow: "inset 0 0 0 1px rgb(221,221,221)" }}></div>
            ))}
          </div>
        </div>

        {/* Statistics */}
        <div style={{ position: "absolute", left: 106, top: 634, width: 1756 }}>
          <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", width: 693, marginBottom: 16 }}>
            <span style={{ fontFamily: "var(--font-ui)", fontWeight: 700, fontSize: 20, color: "rgb(27,27,27)" }}>Statistics</span>
            <span onClick={() => router.push("/dashboard/activity")} style={{ fontWeight: 500, fontSize: 14, color: "rgb(144,144,144)", cursor: "pointer" }}>Activity log</span>
          </div>
          <div style={{ display: "flex", gap: 16 }}>
            <div style={{ position: "relative", width: 338, height: 207, borderRadius: 16, boxShadow: "inset 0 0 0 1px rgb(227,227,227)", boxSizing: "border-box", padding: 16 }}>
              <div style={{ fontWeight: 500, fontSize: 16, color: "rgb(27,27,27)" }}>Total views</div>
              <div style={{ marginTop: 6, display: "flex", alignItems: "baseline", gap: 8 }}>
                <span style={{ fontWeight: 700, fontSize: 30, letterSpacing: "-0.8px", color: "rgb(27,27,27)" }}>{fmt(stats?.views.allTime)}</span>
              </div>
              <div style={{ fontSize: 12, color: "rgb(144,144,144)" }}>All time</div>
              <div style={{ position: "absolute", right: 16, top: 44 }}><Spark data={counts(stats?.views)} w={120} h={54} color="rgb(255,60,140)" id="dhS" /></div>
              <div style={{ position: "absolute", left: 16, right: 16, bottom: 16, display: "flex", justifyContent: "space-between" }}>
                <MiniStat label="Downloads" value={fmt(stats?.downloads.allTime)} />
                <MiniStat label="Faces detected" value={fmt(stats?.faces)} />
                <MiniStat label="Face searches" value={fmt(stats?.faceSearches.last7Days)} delta={stats ? percentChange(stats.faceSearches.last7Days, stats.faceSearches.previous7Days) : ""} />
              </div>
            </div>
            <div style={{ width: 480, height: 207, borderRadius: 16, boxShadow: "inset 0 0 0 1px rgb(227,227,227)", boxSizing: "border-box", padding: 16 }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div>
                  <div style={{ fontWeight: 500, fontSize: 16, color: "rgb(27,27,27)" }}>See Everything at a Glance</div>
                  <div style={{ marginTop: 4, fontSize: 12, color: "rgb(144,144,144)" }}>Daily views and downloads across your albums.</div>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: 11, color: "rgb(120,120,120)" }}>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}><span style={{ width: 7, height: 7, borderRadius: "50%", background: "rgb(255,60,140)" }}></span>Views</span>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}><span style={{ width: 7, height: 7, borderRadius: "50%", background: "rgb(6,126,254)" }}></span>Downloads</span>
                </div>
              </div>
              <div style={{ marginTop: 10 }}>
                <GlanceChart views={counts(stats?.views)} downloads={counts(stats?.downloads)} days={(stats?.views.daily || []).map((d) => d.date)} />
              </div>
            </div>
          </div>
        </div>
      </DashboardFrame>
    </Stage>
  );
}
