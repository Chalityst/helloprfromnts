"use client";
// HELLOPRFROMNTS — Dashboard › Activity (audit log).
// GET /api/audit, newest first: what the signed-in photographer did, what
// happened to their account (logins, failed logins), and everything on the
// albums they own or are on the team of — kept after an album is deleted.
import React from "react";
import { Stage } from "../../Stage";
import { Icon } from "../../../ds";
import { auditLog, listAlbums, albumRole } from "../../../lib/api";
import { useLoad, useRequireUser } from "../../../lib/hooks";
import { DashboardFrame } from "../DashboardRail";

const ACTIONS = {
  ACCOUNT_CREATED: { label: "Account", icon: "smile", color: "rgb(6,126,254)" },
  LOGIN: { label: "Login", icon: "users-round", color: "rgb(120,120,120)" },
  LOGIN_FAILED: { label: "Failed login", icon: "users-round", color: "rgb(236,40,78)" },
  ALBUM_CREATED: { label: "Album", icon: "file-image", color: "rgb(0,150,44)" },
  ALBUM_UPDATED: { label: "Album", icon: "pen-line", color: "rgb(120,120,120)" },
  ALBUM_DELETED: { label: "Album", icon: "file-image", color: "rgb(236,40,78)" },
  MEMBER_ADDED: { label: "Team", icon: "users-round", color: "rgb(0,150,44)" },
  MEMBER_REMOVED: { label: "Team", icon: "users-round", color: "rgb(236,40,78)" },
  PHOTO_UPLOADED: { label: "Picture", icon: "hard-drive-download", color: "rgb(0,150,44)" },
  PHOTO_DELETED: { label: "Picture", icon: "file-image", color: "rgb(236,40,78)" },
  ACCESS_DENIED: { label: "Refused", icon: "clipboard-list", color: "rgb(214,120,0)" },
};

const when = (iso) => new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
const TD = { padding: "11px 16px", fontSize: 14, color: "rgb(60,60,60)", borderBottom: "1px solid rgb(245,245,245)", verticalAlign: "top" };
const TH = { textAlign: "left", padding: "10px 16px", fontWeight: 500, fontSize: 12, letterSpacing: "0.4px", textTransform: "uppercase", color: "rgb(144,144,144)", borderBottom: "1px solid rgb(238,238,238)", position: "sticky", top: 0, background: "rgb(250,250,250)" };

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

  return (
    <Stage width={1920} height={1080}>
      <DashboardFrame active="activity" crumb="Activity" user={user}>
        <h1 style={{ position: "absolute", left: 93, top: 66, margin: 0, fontFamily: "var(--font-compact)", fontWeight: 500, fontSize: 32, letterSpacing: "-0.5px", color: "rgb(0,0,0)" }}>Activity</h1>
        <div style={{ position: "absolute", left: 95, top: 112, fontWeight: 300, fontSize: 14, color: error ? "rgb(236,40,78)" : "rgb(150,150,150)" }}>
          {error || "Your actions, sign-ins to your account, and everything on your albums."}
        </div>
        <label style={{ position: "absolute", right: 51, top: 74, display: "flex", alignItems: "center", gap: 10, fontFamily: "var(--font-compact)", fontSize: 13, color: "rgb(120,120,120)" }}>
          Album
          <select value={albumId} onChange={(e) => setAlbumId(e.target.value)} style={{ height: 34, minWidth: 220, padding: "0 10px", borderRadius: 8, border: "0.8px solid rgb(225,225,225)", background: "#fff", fontFamily: "inherit", fontSize: 13 }}>
            <option value="">All activity</option>
            {mine.map((a) => <option key={a.id} value={a.id}>{a.title}</option>)}
          </select>
        </label>

        <div style={{ position: "absolute", left: 99, top: 148, width: 1770, height: 900, overflowY: "auto", borderRadius: 20, background: "rgb(250,250,250)", boxShadow: "inset 0 0 0 1px rgb(248,242,242)" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontFamily: "var(--font-body)" }}>
            <thead>
              <tr>
                <th style={{ ...TH, width: 200 }}>When</th>
                <th style={{ ...TH, width: 170 }}>Type</th>
                <th style={{ ...TH, width: 240 }}>Who</th>
                <th style={TH}>What</th>
                <th style={{ ...TH, width: 180 }}>From</th>
              </tr>
            </thead>
            <tbody>
              {events.map((e) => {
                const a = ACTIONS[e.action] || { label: e.action, icon: "clipboard-list", color: "rgb(120,120,120)" };
                const who = e.actorId && e.actorId === user?.id ? "You" : e.actorName || "Someone";
                return (
                  <tr key={e.id}>
                    <td style={{ ...TD, color: "rgb(130,130,130)", whiteSpace: "nowrap" }}>{when(e.createdAt)}</td>
                    <td style={TD}>
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 6, color: a.color, fontWeight: 500 }}>
                        <Icon name={a.icon} size={16} />{a.label}
                      </span>
                    </td>
                    <td style={TD}>{e.action === "LOGIN_FAILED" ? <span title="What was typed as the username or email">“{e.actorName}”</span> : who}</td>
                    <td style={TD}>{e.summary}</td>
                    <td style={{ ...TD, color: "rgb(150,150,150)", fontFamily: "var(--font-compact)", fontSize: 12 }}>{e.ip || ""}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <div style={{ padding: 18, textAlign: "center" }}>
            {loading ? (
              <span style={{ fontSize: 13, color: "rgb(150,150,150)" }}>Loading…</span>
            ) : next ? (
              <button onClick={() => load(next)} style={{ height: 34, padding: "0 18px", borderRadius: 1441, border: "0.8px solid rgb(225,225,225)", background: "#fff", fontFamily: "var(--font-compact)", fontSize: 13, cursor: "pointer" }}>Load older</button>
            ) : (
              <span style={{ fontSize: 13, color: "rgb(180,180,180)" }}>{events.length ? "That's everything." : "Nothing here yet."}</span>
            )}
          </div>
        </div>
      </DashboardFrame>
    </Stage>
  );
}
