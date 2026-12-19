"use client";
// HELLOPRFROMNTS — Dashboard › Activity (audit log).
// GET /api/audit, newest first: what the signed-in photographer did, what
// happened to their account (sign-ins, failed sign-ins), and everything on the
// albums they own or are on the team of — kept after an album is deleted.
// Grouped by day; times are relative, with the exact time on hover.
import React from "react";
import { Stage } from "../../Stage";
import { auditLog, listAlbums, albumRole } from "../../../lib/api";
import { useLoad, useRequireUser } from "../../../lib/hooks";
import { DashboardFrame } from "../DashboardRail";
import { C, Card, Glyph, actionMeta, fullTime, relativeTime } from "../ui";
import { LoadingLabel, Skeleton } from "../../Skeleton";

const X = 99;
const W = 1770;

function dayHeading(iso) {
  const d = new Date(iso);
  const start = (t) => new Date(t.getFullYear(), t.getMonth(), t.getDate()).getTime();
  const diff = Math.round((start(new Date()) - start(d)) / 86400000);
  if (diff === 0) return "Today";
  if (diff === 1) return "Yesterday";
  return d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
}

export default function ActivityScreen() {
  const user = useRequireUser();
  const { data: albums } = useLoad(listAlbums, []);
  const [albumId, setAlbumId] = React.useState("");
  const [events, setEvents] = React.useState([]);
  const [next, setNext] = React.useState(null);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState("");

  const load = React.useCallback(async (before) => {
    setLoading(true);
    setError("");
    try {
      const page = await auditLog({ before, albumId: albumId || undefined });
      setEvents((e) => (before ? [...e, ...page.events] : page.events));
      setNext(page.nextBefore);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [albumId]);

  React.useEffect(() => { if (user) load(); }, [user, load]);

  const mine = (albums || []).filter((a) => albumRole(a, user) !== "viewer");
  const groups = [];
  for (const e of events) {
    const label = dayHeading(e.createdAt);
    if (groups.at(-1)?.label !== label) groups.push({ label, items: [] });
    groups.at(-1).items.push(e);
  }
  const failed = events.filter((e) => e.action === "LOGIN_FAILED").length;
  const refused = events.filter((e) => e.action === "ACCESS_DENIED").length;

  return (
    <Stage width={1920} height={1080}>
      <DashboardFrame active="activity" crumb="Activity" user={user}>
        <div style={{ position: "absolute", left: X, top: 62, width: W, display: "flex", alignItems: "flex-end", justifyContent: "space-between" }}>
          <div>
            <h1 style={{ margin: 0, fontFamily: "var(--font-compact)", fontWeight: 600, fontSize: 30, letterSpacing: "-0.6px", color: "rgb(0,0,0)" }}>Activity</h1>
            <div style={{ marginTop: 6, fontSize: 14, color: error ? C.red : C.muted }}>
              {error || "Your actions, sign-ins to your account, and everything on your albums."}
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            {(failed > 0 || refused > 0) && (
              <span style={{ display: "inline-flex", alignItems: "center", gap: 6, height: 34, padding: "0 12px", borderRadius: 17, background: "rgb(255,246,236)", color: C.amber, fontSize: 13 }}>
                <Glyph name="alert" size={15} />
                {[failed && `${failed} failed sign-in${failed === 1 ? "" : "s"}`, refused && `${refused} refused action${refused === 1 ? "" : "s"}`].filter(Boolean).join(" · ")} shown
              </span>
            )}
            <label style={{ display: "flex", alignItems: "center", gap: 10, fontFamily: "var(--font-compact)", fontSize: 13, color: C.muted }}>
              Album
              <select value={albumId} onChange={(e) => setAlbumId(e.target.value)} style={{ height: 38, minWidth: 240, padding: "0 12px", borderRadius: 10, border: `1px solid ${C.line}`, background: "#fff", fontFamily: "inherit", fontSize: 13.5, color: C.text }}>
                <option value="">All activity</option>
                {mine.map((a) => <option key={a.id} value={a.id}>{a.title}</option>)}
              </select>
            </label>
          </div>
        </div>

        <Card style={{ left: X, top: 140, width: W, height: 910, padding: "6px 28px 20px", overflowY: "auto" }}>
          {loading && !events.length && (
            <div>
              <LoadingLabel>Loading activity…</LoadingLabel>
              <Skeleton w={70} h={11} style={{ margin: "20px 0 12px" }} />
              {Array.from({ length: 9 }, (_, i) => (
                <div key={i} style={{ display: "grid", gridTemplateColumns: "34px 150px 1fr 200px 150px", alignItems: "center", gap: 16, height: 52, borderBottom: "1px solid rgb(245,245,247)" }}>
                  <Skeleton w={32} h={32} r={16} />
                  <Skeleton w={70} h={12} />
                  <Skeleton w={["55%", "40%", "62%", "48%", "35%", "58%", "44%", "52%", "38%"][i]} h={13} />
                  <Skeleton w={80} h={12} />
                  <Skeleton w={90} h={11} style={{ justifySelf: "end" }} />
                </div>
              ))}
            </div>
          )}
          {groups.map((g) => (
            <div key={g.label}>
              <div style={{ position: "sticky", top: 0, zIndex: 1, padding: "16px 0 8px", background: "#fff", fontSize: 12, fontWeight: 600, letterSpacing: "0.4px", textTransform: "uppercase", color: C.muted }}>{g.label}</div>
              {g.items.map((e) => {
                const a = actionMeta(e.action);
                const who = e.action === "LOGIN_FAILED" ? null : e.actorId && e.actorId === user?.id ? "You" : e.actorName || "Someone";
                return (
                  <div key={e.id} style={{ display: "grid", gridTemplateColumns: "34px 150px 1fr 200px 150px", alignItems: "center", gap: 16, minHeight: 52, borderBottom: "1px solid rgb(245,245,247)" }}>
                    <span style={{ width: 32, height: 32, borderRadius: "50%", boxShadow: `inset 0 0 0 1px ${C.line}`, color: a.color, display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
                      <Glyph name={a.icon} size={16} />
                    </span>
                    <span style={{ fontSize: 13, fontWeight: 600, color: a.color }}>{a.label}</span>
                    <span style={{ fontSize: 14, color: C.ink, padding: "8px 0" }}>
                      {e.summary}
                      <span style={{ marginLeft: 8, fontSize: 12.5, color: C.muted }}>
                        {who ? `by ${who}` : <span title="What was typed as the username or email">tried “{e.actorName}”</span>}
                      </span>
                    </span>
                    <span title={fullTime(e.createdAt)} style={{ fontSize: 13, color: C.muted, whiteSpace: "nowrap" }}>{relativeTime(e.createdAt)}</span>
                    <span title={e.ip ? "IP address (shown only for your own account's events)" : undefined} style={{ fontFamily: "var(--font-compact)", fontSize: 12, color: C.faint, textAlign: "right" }}>{e.ip || ""}</span>
                  </div>
                );
              })}
            </div>
          ))}
          <div style={{ padding: 22, textAlign: "center" }}>
            {loading ? (
              events.length ? <span style={{ fontSize: 13, color: C.muted }}>Loading older…</span> : null
            ) : next ? (
              <button type="button" onClick={() => load(next)} style={{ height: 36, padding: "0 20px", borderRadius: 1441, border: `1px solid ${C.line}`, background: "#fff", fontFamily: "var(--font-compact)", fontSize: 13, color: C.text, cursor: "pointer" }}>Load older</button>
            ) : (
              <span style={{ fontSize: 13, color: C.faint }}>{events.length ? "That's everything." : "Nothing here yet."}</span>
            )}
          </div>
        </Card>
      </DashboardFrame>
    </Stage>
  );
}
