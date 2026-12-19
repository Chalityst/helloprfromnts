"use client";
// HELLOPRFROMNTS — Dashboard Home (logged-in landing).
// Keeps the Dashboard_Minimal frame (rail, window card, breadcrumb, account chips)
// and lays the page out as a working dashboard on the 1920x1080 stage:
//   header + quick actions
//   KPI cards: views, downloads, pictures (processing progress), faces
//   14-day views/downloads chart (hover for a day)  |  recent activity
//   your albums, ranked by views this week           |  photographers on your albums
//
// Numbers come from GET /api/stats/overview and cover the albums the signed-in
// photographer owns or is on the team of; face searches are site-wide. Activity
// is the newest page of GET /api/audit.
import React from "react";
import { useRouter } from "next/navigation";
import { Stage } from "../Stage";
import { listAlbums, listPhotographers, statsOverview, auditLog, percentChange, albumRole } from "../../lib/api";
import { useLoad, useRequireUser } from "../../lib/hooks";
import { DashboardFrame } from "./DashboardRail";
import { C, Card, CardHeader, Delta, Glyph, LinkButton, RoleBadge, actionMeta, fmt, fullTime, niceMax, relativeTime } from "./ui";
import { LoadingLabel, Skeleton } from "../Skeleton";

const X = 99; // content left edge
const W = 1770; // content width
const LEFT_W = 1150;
const RIGHT_X = X + LEFT_W + 20;
const RIGHT_W = W - LEFT_W - 20;

const counts = (series) => (series?.daily || []).map((d) => d.count);
const dayLabel = (d, opts = { day: "numeric", month: "short" }) => new Date(d + "T00:00:00").toLocaleDateString("en-GB", opts);

function greeting() {
  const h = new Date().getHours();
  return h < 5 ? "Good night" : h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}

function Spark({ data, w, h, color, id }) {
  if (data.length < 2) return <svg width={w} height={h} aria-hidden="true" />;
  const max = Math.max(1, ...data);
  const pt = (v, i) => `${(i / (data.length - 1)) * w},${h - (v / max) * (h - 4) - 2}`;
  const line = data.map((v, i) => (i ? "L" : "M") + pt(v, i)).join(" ");
  return (
    <svg width={w} height={h} style={{ display: "block", overflow: "visible" }} aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity={0.22} />
          <stop offset="100%" stopColor={color} stopOpacity={0} />
        </linearGradient>
      </defs>
      <path d={`${line} L${w},${h} L0,${h} Z`} fill={`url(#${id})`} />
      <path d={line} fill="none" stroke={color} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

function KpiCard({ index, icon, color, tint, label, value, unit, delta, foot, loading, children }) {
  const w = (W - 3 * 20) / 4;
  return (
    <Card style={{ left: X + index * (w + 20), top: 140, width: w, height: 150, padding: "18px 20px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <span style={{ width: 30, height: 30, borderRadius: 9, background: tint, color, display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
          <Glyph name={icon} size={17} />
        </span>
        <span style={{ fontSize: 13.5, fontWeight: 500, color: C.text }}>{label}</span>
      </div>
      {loading ? (
        <>
          <Skeleton w={84} h={30} r={8} style={{ marginTop: 18 }} />
          <Skeleton w={170} h={11} style={{ marginTop: 12 }} />
        </>
      ) : (
        <>
          <div style={{ marginTop: 14, display: "flex", alignItems: "baseline", gap: 8 }}>
            <span style={{ fontWeight: 650, fontSize: 32, letterSpacing: "-1px", color: C.ink, fontVariantNumeric: "tabular-nums" }}>{value}</span>
            {unit && <span style={{ fontSize: 14, color: C.muted }}>{unit}</span>}
            <Delta text={delta} />
          </div>
          <div style={{ marginTop: 4, fontSize: 12.5, color: C.muted }}>{foot}</div>
          {children}
        </>
      )}
    </Card>
  );
}

/** Daily views and downloads, 14 days, with axis, gridlines and a hover read-out. */
function TrafficChart({ views, downloads }) {
  const w = LEFT_W - 48 - 36;
  const h = 210;
  const [hover, setHover] = React.useState(null);
  const days = (views?.daily || []).map((d) => d.date);
  const v = counts(views);
  const d = counts(downloads);
  const n = days.length;
  const top = niceMax(Math.max(0, ...v, ...d));
  const x = (i) => (n > 1 ? (i / (n - 1)) * w : 0);
  const y = (val) => h - (val / top) * h;
  const path = (a) => a.map((val, i) => (i ? "L" : "M") + x(i).toFixed(1) + "," + y(val).toFixed(1)).join(" ");
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((f) => Math.round(top * f));

  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    const rel = ((e.clientX - r.left) / r.width) * w; // the stage is CSS-scaled, so work in its units
    setHover(Math.max(0, Math.min(n - 1, Math.round((rel / w) * (n - 1)))));
  };

  if (!n) {
    // Gridlines plus a soft wave where the lines will be.
    return (
      <div style={{ position: "relative", marginLeft: 36, width: w, height: h + 24 }}>
        <LoadingLabel>Loading the traffic chart…</LoadingLabel>
        {[0, 0.25, 0.5, 0.75, 1].map((f) => <div key={f} style={{ position: "absolute", left: 0, right: 0, top: h * f, height: 1, background: "rgb(242,242,244)" }} />)}
        <Skeleton w="100%" h={h * 0.55} r={12} style={{ position: "absolute", left: 0, bottom: 24, opacity: 0.7 }} />
      </div>
    );
  }
  const empty = v.every((c) => !c) && d.every((c) => !c);

  return (
    <div style={{ position: "relative", marginLeft: 36 }}>
      <svg width={w} height={h + 24} style={{ display: "block", overflow: "visible" }} role="img" aria-label="Daily album views and picture downloads over the last 14 days" onMouseMove={onMove} onMouseLeave={() => setHover(null)}>
        <defs>
          <linearGradient id="tcV" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={C.pink} stopOpacity={0.16} />
            <stop offset="100%" stopColor={C.pink} stopOpacity={0} />
          </linearGradient>
        </defs>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={0} x2={w} y1={y(t)} y2={y(t)} stroke={t ? "rgb(242,242,244)" : "rgb(226,226,230)"} />
            <text x={-10} y={y(t) + 4} fontSize={11} fill={C.faint} textAnchor="end">{t}</text>
          </g>
        ))}
        {days.map((day, i) => (i % 2 === 1 || i === n - 1) && (
          <text key={day} x={x(i)} y={h + 18} fontSize={11} fill={hover === i ? C.text : C.faint} textAnchor={i === n - 1 ? "end" : "middle"}>
            {i === n - 1 ? "Today" : dayLabel(day)}
          </text>
        ))}
        <path d={`${path(v)} L${w},${h} L0,${h} Z`} fill="url(#tcV)" />
        <path d={path(v)} fill="none" stroke={C.pink} strokeWidth={2.4} strokeLinejoin="round" strokeLinecap="round" />
        <path d={path(d)} fill="none" stroke={C.blue} strokeWidth={2.4} strokeLinejoin="round" strokeLinecap="round" />
        {hover != null && (
          <g pointerEvents="none">
            <line x1={x(hover)} x2={x(hover)} y1={0} y2={h} stroke="rgb(210,210,215)" strokeDasharray="3 3" />
            <circle cx={x(hover)} cy={y(v[hover])} r={4.5} fill="#fff" stroke={C.pink} strokeWidth={2.2} />
            <circle cx={x(hover)} cy={y(d[hover])} r={4.5} fill="#fff" stroke={C.blue} strokeWidth={2.2} />
          </g>
        )}
        {/* Transparent hit area so hovering anywhere over the plot works */}
        <rect x={0} y={0} width={w} height={h} fill="transparent" />
      </svg>
      {empty && (
        <div style={{ position: "absolute", left: 0, top: 0, width: w, height: h, display: "flex", alignItems: "center", justifyContent: "center", pointerEvents: "none", fontSize: 13, color: C.muted }}>
          No views or downloads in the last 14 days yet. Share an album's public page to get started.
        </div>
      )}
      {hover != null && (
        <div style={{ position: "absolute", top: 6, left: Math.min(Math.max(x(hover) - 80, 0), w - 160), width: 160, padding: "9px 12px", borderRadius: 10, background: "rgba(24,24,27,0.92)", color: "#fff", fontSize: 12, pointerEvents: "none", boxShadow: "0 6px 18px rgba(0,0,0,0.18)" }}>
          <div style={{ fontWeight: 600, marginBottom: 5 }}>{dayLabel(days[hover], { weekday: "short", day: "numeric", month: "short" })}</div>
          <div style={{ display: "flex", justifyContent: "space-between" }}><span><Dot color={C.pink} />Views</span><b>{v[hover]}</b></div>
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 2 }}><span><Dot color={C.blue} />Downloads</span><b>{d[hover]}</b></div>
        </div>
      )}
    </div>
  );
}

const Dot = ({ color }) => <span style={{ display: "inline-block", width: 8, height: 8, borderRadius: "50%", background: color, marginRight: 6 }} />;

function Thumb({ album, size = 40 }) {
  return (
    <span style={{ width: size * 1.3, height: size, flexShrink: 0, borderRadius: 8, overflow: "hidden", display: "inline-flex", alignItems: "center", justifyContent: "center", color: "#fff", background: album.coverPhotoUrl ? `url(${album.coverPhotoUrl}) center / cover no-repeat` : `linear-gradient(135deg, ${album.colorFrom}, ${album.colorTo})` }}>
      {!album.coverPhotoUrl && <Glyph name="tree-palm" size={size * 0.5} />}
    </span>
  );
}

const TH = { textAlign: "right", padding: "0 14px 10px", fontWeight: 500, fontSize: 11.5, letterSpacing: "0.3px", textTransform: "uppercase", color: C.muted, borderBottom: `1px solid ${C.line}`, whiteSpace: "nowrap" };
const TD = { textAlign: "right", padding: "0 14px", height: 50, fontSize: 14, color: C.text, borderBottom: "1px solid rgb(245,245,247)", fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" };

function AlbumsTable({ rows, onOpen, onCreate }) {
  if (!rows) {
    return (
      <div>
        <LoadingLabel>Loading your albums…</LoadingLabel>
        <Skeleton h={11} w="100%" style={{ marginBottom: 18, opacity: 0.6 }} />
        {[0, 1, 2, 3].map((i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 14, height: 50, borderBottom: "1px solid rgb(245,245,247)" }}>
            <Skeleton w={44} h={34} r={8} />
            <Skeleton w={[210, 160, 240, 180][i]} h={13} />
            <span style={{ flex: 1 }} />
            {[40, 40, 40, 40, 40].map((cw, j) => <Skeleton key={j} w={cw} h={13} style={{ marginLeft: 46 }} />)}
          </div>
        ))}
      </div>
    );
  }
  if (!rows.length) {
    return (
      <div style={{ height: 250, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10, color: C.muted, fontSize: 14 }}>
        <span style={{ width: 52, height: 52, borderRadius: 16, background: "rgb(255,240,247)", color: C.pink, display: "inline-flex", alignItems: "center", justifyContent: "center" }}><Glyph name="image" size={26} /></span>
        <div style={{ fontWeight: 600, color: C.ink, fontSize: 15 }}>No albums yet</div>
        <div>Create an album, upload pictures, and their numbers show up here.</div>
        <button type="button" onClick={onCreate} style={PRIMARY}><Glyph name="plus" size={16} />New album</button>
      </div>
    );
  }
  return (
    <table style={{ width: "100%", borderCollapse: "collapse", fontFamily: "var(--font-body)" }}>
      <thead>
        <tr>
          <th style={{ ...TH, textAlign: "left", paddingLeft: 4 }}>Album</th>
          <th style={TH}>Pictures</th>
          <th style={TH}>Faces</th>
          <th style={TH}>Views · 7d</th>
          <th style={TH}>Views · all</th>
          <th style={TH}>Downloads · 7d</th>
          <th style={{ ...TH, textAlign: "left" }}>Status</th>
        </tr>
      </thead>
      <tbody>
        {rows.map(({ album, stat, role }) => (
          <tr key={album.id} tabIndex={0} role="link" aria-label={`Open ${album.title}`} onClick={() => onOpen(album.id)} onKeyDown={(e) => e.key === "Enter" && onOpen(album.id)} className="dash-row" style={{ cursor: "pointer" }}>
            <td style={{ ...TD, textAlign: "left", paddingLeft: 4, maxWidth: 380 }}>
              <span style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <Thumb album={album} size={34} />
                <span style={{ fontWeight: 600, color: C.ink, overflow: "hidden", textOverflow: "ellipsis", maxWidth: 260 }}>{album.title}</span>
                <RoleBadge role={role} />
              </span>
            </td>
            <td style={TD}>{fmt(stat.photos)}</td>
            <td style={TD}>{fmt(stat.faces)}</td>
            <td style={{ ...TD, fontWeight: 600, color: stat.views7Days ? C.ink : C.faint }}>{fmt(stat.views7Days)}</td>
            <td style={TD}>{fmt(stat.viewsAllTime)}</td>
            <td style={{ ...TD, color: stat.downloads7Days ? C.text : C.faint }}>{fmt(stat.downloads7Days)}</td>
            <td style={{ ...TD, textAlign: "left" }}>
              {stat.processing ? (
                <span style={{ display: "inline-flex", alignItems: "center", gap: 6, color: C.amber, fontSize: 13 }}><span className="dash-pulse" style={{ width: 7, height: 7, borderRadius: "50%", background: C.amber }} />Processing {stat.processing}</span>
              ) : stat.photos ? (
                <span style={{ display: "inline-flex", alignItems: "center", gap: 6, color: C.green, fontSize: 13 }}><span style={{ width: 7, height: 7, borderRadius: "50%", background: C.green }} />Ready</span>
              ) : (
                <span style={{ color: C.faint, fontSize: 13 }}>Empty</span>
              )}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function ActivityFeed({ events, userId }) {
  if (!events) {
    return (
      <div>
        <LoadingLabel>Loading recent activity…</LoadingLabel>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div key={i} style={{ display: "flex", gap: 12, padding: "9px 0" }}>
            <Skeleton w={29} h={29} r={15} />
            <span style={{ flex: 1, display: "flex", flexDirection: "column", gap: 7, paddingTop: 2 }}>
              <Skeleton w={["80%", "65%", "90%", "70%", "75%", "60%"][i]} h={12} />
              <Skeleton w={110} h={10} />
            </span>
          </div>
        ))}
      </div>
    );
  }
  if (!events.length) return <div style={{ padding: 30, textAlign: "center", color: C.muted, fontSize: 13 }}>Nothing has happened yet.</div>;
  return (
    <ol style={{ listStyle: "none", margin: 0, padding: 0 }}>
      {events.map((e, i) => {
        const a = actionMeta(e.action);
        const who = e.action === "LOGIN_FAILED" ? "Someone" : e.actorId && e.actorId === userId ? "You" : e.actorName || "Someone";
        return (
          <li key={e.id} style={{ position: "relative", display: "flex", gap: 12, padding: "9px 0" }}>
            {i < events.length - 1 && <span style={{ position: "absolute", left: 14, top: 38, bottom: -8, width: 1, background: C.line }} />}
            <span style={{ width: 29, height: 29, flexShrink: 0, borderRadius: "50%", background: "#fff", boxShadow: `inset 0 0 0 1px ${C.line}`, color: a.color, display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
              <Glyph name={a.icon} size={15} />
            </span>
            <span style={{ minWidth: 0, flex: 1 }}>
              <span style={{ display: "block", fontSize: 13.5, color: C.ink, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }} title={e.summary}>{e.summary}</span>
              <span style={{ display: "block", marginTop: 2, fontSize: 12, color: C.muted }} title={fullTime(e.createdAt)}>{who} · {relativeTime(e.createdAt)}</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}

function PeopleList({ people, onOpen }) {
  if (!people) {
    return (
      <div>
        <LoadingLabel>Loading photographers…</LoadingLabel>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, padding: "9px 0", borderBottom: "1px solid rgb(245,245,247)" }}>
            <Skeleton w={34} h={34} r={17} />
            <span style={{ flex: 1, display: "flex", flexDirection: "column", gap: 7 }}>
              <Skeleton w={[140, 120, 160][i]} h={13} />
              <Skeleton w={[220, 180, 200][i]} h={10} />
            </span>
            <Skeleton w={70} h={11} />
          </div>
        ))}
      </div>
    );
  }
  if (!people.length) {
    return (
      <div style={{ padding: "26px 8px", textAlign: "center", color: C.muted, fontSize: 13, lineHeight: "20px" }}>
        Nobody else works on your albums yet.<br />Open an album and use <b style={{ color: C.text }}>Manage team</b> to add photographers.
      </div>
    );
  }
  return (
    <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
      {people.map((p) => (
        <li key={p.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "9px 0", borderBottom: "1px solid rgb(245,245,247)" }}>
          <span style={{ width: 34, height: 34, borderRadius: "50%", background: "rgb(255,240,247)", color: C.pink, display: "inline-flex", alignItems: "center", justifyContent: "center", fontWeight: 600, fontSize: 14 }}>
            {p.displayName.slice(0, 1).toUpperCase()}
          </span>
          <span style={{ flex: 1, minWidth: 0 }}>
            <span style={{ display: "block", fontSize: 14, fontWeight: 600, color: C.ink }}>{p.displayName}</span>
            <span style={{ display: "block", fontSize: 12, color: C.muted, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>@{p.username} · {p.albums.join(", ")}</span>
          </span>
          <span style={{ fontSize: 12.5, color: C.muted, whiteSpace: "nowrap" }}>{fmt(p.photos)} pictures</span>
        </li>
      ))}
      <li style={{ paddingTop: 10 }}><LinkButton onClick={onOpen}>All photographers</LinkButton></li>
    </ul>
  );
}

const PRIMARY = { display: "inline-flex", alignItems: "center", gap: 7, height: 38, padding: "0 18px", border: 0, borderRadius: 1441, background: "rgb(255,78,143)", boxShadow: "0 4px 12px -4px rgba(255,78,143,0.55)", fontFamily: "var(--font-compact)", fontWeight: 600, fontSize: 14, color: "#fff", cursor: "pointer" };
const SECONDARY = { display: "inline-flex", alignItems: "center", gap: 7, height: 38, padding: "0 16px", border: `1px solid ${C.line}`, borderRadius: 1441, background: "#fff", fontFamily: "var(--font-compact)", fontWeight: 500, fontSize: 14, color: C.text, cursor: "pointer" };

export default function DashboardHomeScreen() {
  const router = useRouter();
  const user = useRequireUser();
  const { data: albums } = useLoad(listAlbums, []);
  // Wait for the signed-in check before the signed-in endpoints, so a stale token is refreshed once, not twice.
  const { data: stats } = useLoad(() => (user ? statsOverview() : Promise.resolve(undefined)), [user?.id]);
  const { data: team } = useLoad(() => (user ? listPhotographers() : Promise.resolve(undefined)), [user?.id]);
  const { data: activity } = useLoad(() => (user ? auditLog({ limit: 7 }) : Promise.resolve(undefined)), [user?.id]);

  const byId = React.useMemo(() => new Map((albums || []).map((a) => [a.id, a])), [albums]);
  const rows = stats && albums
    ? stats.perAlbum.filter((s) => byId.has(s.albumId)).map((s) => ({ stat: s, album: byId.get(s.albumId), role: albumRole(byId.get(s.albumId), user) }))
    : null;

  // Photographers who share at least one album with me, and which ones.
  const people = React.useMemo(() => {
    if (!team || !albums || !user) return null;
    const shared = new Map();
    for (const a of albums) {
      if (albumRole(a, user) === "viewer") continue;
      for (const p of [a.owner, ...a.members].filter(Boolean)) {
        if (p.id === user.id) continue;
        shared.set(p.id, [...(shared.get(p.id) || []), a.title]);
      }
    }
    return team.filter((p) => shared.has(p.id)).map((p) => ({ ...p, albums: shared.get(p.id) })).slice(0, 5);
  }, [team, albums, user]);

  const firstName = user?.displayName.split(" ")[0] ?? "";
  const ready = stats ? stats.photos - stats.processing : 0;
  const pct = stats && stats.photos ? Math.round((ready / stats.photos) * 100) : 0;
  const today = new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });
  const newAlbum = () => router.push("/dashboard/albums?new=1");

  return (
    <Stage width={1920} height={1080}>
      <style>{`
        .dash-row:hover td, .dash-row:focus-visible td { background: rgb(250,250,252); }
        .dash-row:focus-visible { outline: 2px solid rgb(6,126,254); outline-offset: -2px; }
        @keyframes dashPulse { 0%,100% { opacity: 1 } 50% { opacity: .35 } }
        .dash-pulse { animation: dashPulse 1.4s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) { .dash-pulse { animation: none; } }
      `}</style>
      <DashboardFrame active="home" crumb="Overview" user={user}>
        {/* Header */}
        <div style={{ position: "absolute", left: X, top: 62, width: W, display: "flex", alignItems: "flex-end", justifyContent: "space-between" }}>
          <div>
            <h1 style={{ margin: 0, fontFamily: "var(--font-compact)", fontWeight: 600, fontSize: 30, letterSpacing: "-0.6px", color: "rgb(0,0,0)" }}>
              {greeting()}{firstName ? `, ${firstName}` : ""}
            </h1>
            <div style={{ marginTop: 6, fontSize: 14, color: C.muted }}>
              {today} · {stats ? `${fmt(stats.albums)} ${stats.albums === 1 ? "album" : "albums"}, ${fmt(stats.photos)} pictures` : <Skeleton inline w={150} h={12} />}
            </div>
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <button type="button" onClick={() => router.push("/dashboard/activity")} style={SECONDARY}><Glyph name="clipboard-list" size={17} />Activity log</button>
            <button type="button" onClick={() => router.push("/")} style={SECONDARY}><Glyph name="cloudy" size={17} />Public site</button>
            <button type="button" onClick={newAlbum} style={PRIMARY}><Glyph name="plus" size={17} />New album</button>
          </div>
        </div>

        {/* KPI cards */}
        <KpiCard index={0} loading={!stats} icon="eye" color={C.pink} tint="rgb(255,238,246)" label="Album views" value={fmt(stats?.views.last7Days)} delta={stats ? percentChange(stats.views.last7Days, stats.views.previous7Days) : ""} foot={`Last 7 days · ${fmt(stats?.views.allTime)} all time`}>
          <div style={{ position: "absolute", right: 20, bottom: 22 }}><Spark data={counts(stats?.views)} w={150} h={46} color={C.pink} id="kV" /></div>
        </KpiCard>
        <KpiCard index={1} loading={!stats} icon="download" color={C.blue} tint="rgb(232,242,255)" label="Downloads" value={fmt(stats?.downloads.last7Days)} delta={stats ? percentChange(stats.downloads.last7Days, stats.downloads.previous7Days) : ""} foot={`Last 7 days · ${fmt(stats?.downloads.allTime)} all time`}>
          <div style={{ position: "absolute", right: 20, bottom: 22 }}><Spark data={counts(stats?.downloads)} w={150} h={46} color={C.blue} id="kD" /></div>
        </KpiCard>
        <KpiCard index={2} loading={!stats} icon="image" color={C.violet} tint="rgb(240,237,255)" label="Pictures" value={fmt(stats?.photos)} foot={!stats ? "…" : stats.processing ? `${fmt(stats.processing)} still detecting faces` : stats.photos ? "All processed" : "Nothing uploaded yet"}>
          <div style={{ position: "absolute", left: 20, right: 20, bottom: 20 }} title={`${pct}% processed`}>
            <div style={{ height: 6, borderRadius: 3, background: "rgb(240,240,244)", overflow: "hidden" }}>
              <div style={{ width: `${pct}%`, height: "100%", borderRadius: 3, background: stats?.processing ? C.amber : C.violet, transition: "width .4s" }} />
            </div>
          </div>
        </KpiCard>
        <KpiCard index={3} loading={!stats} icon="face" color={C.green} tint="rgb(230,246,235)" label="Faces detected" value={fmt(stats?.faces)} foot={stats ? `${fmt(stats.faceSearches.last7Days)} selfie searches this week (site-wide)` : "…"}>
          <div style={{ position: "absolute", right: 20, top: 18 }}><Delta text={stats ? percentChange(stats.faceSearches.last7Days, stats.faceSearches.previous7Days) : ""} /></div>
        </KpiCard>

        {/* Traffic chart */}
        <Card style={{ left: X, top: 310, width: LEFT_W, height: 346, padding: "20px 24px" }}>
          <CardHeader
            title="Traffic"
            subtitle="Album views and picture downloads per day, last 14 days"
            right={
              <div style={{ display: "flex", gap: 18, fontSize: 12.5, color: C.text }}>
                <span><Dot color={C.pink} />Views {stats ? <b style={{ color: C.ink }}>{fmt(counts(stats.views).reduce((a, b) => a + b, 0))}</b> : <Skeleton inline w={18} h={11} />}</span>
                <span><Dot color={C.blue} />Downloads {stats ? <b style={{ color: C.ink }}>{fmt(counts(stats.downloads).reduce((a, b) => a + b, 0))}</b> : <Skeleton inline w={18} h={11} />}</span>
              </div>
            }
          />
          <div style={{ marginTop: 26 }}>
            <TrafficChart views={stats?.views} downloads={stats?.downloads} />
          </div>
        </Card>

        {/* Recent activity */}
        <Card style={{ left: RIGHT_X, top: 310, width: RIGHT_W, height: 346, padding: "20px 24px", overflow: "hidden" }}>
          <CardHeader title="Recent activity" right={<LinkButton onClick={() => router.push("/dashboard/activity")}>View all</LinkButton>} />
          <div style={{ marginTop: 10 }}>
            <ActivityFeed events={activity?.events} userId={user?.id} />
          </div>
        </Card>

        {/* Albums table */}
        <Card style={{ left: X, top: 676, width: LEFT_W, height: 374, padding: "20px 24px", overflow: "hidden" }}>
          <CardHeader
            title="Your albums"
            subtitle="Albums you own or are on the team of, most viewed this week first"
            right={<LinkButton onClick={() => router.push("/dashboard/albums")}>All albums</LinkButton>}
          />
          <div style={{ marginTop: 18, maxHeight: 276, overflowY: "auto" }}>
            <AlbumsTable rows={rows} onOpen={(id) => router.push(`/dashboard/album/${id}`)} onCreate={newAlbum} />
          </div>
        </Card>

        {/* People */}
        <Card style={{ left: RIGHT_X, top: 676, width: RIGHT_W, height: 374, padding: "20px 24px", overflow: "hidden" }}>
          <CardHeader title="Working with you" subtitle="Photographers on your albums' teams" />
          <div style={{ marginTop: 12 }}>
            <PeopleList people={people} onOpen={() => router.push("/dashboard/team")} />
          </div>
        </Card>
      </DashboardFrame>
    </Stage>
  );
}
