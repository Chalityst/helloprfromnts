"use client";
// HELLOPRFROMNTS — Dashboard › Photographers.
// Every account with what each has created and uploaded, and which of the
// signed-in photographer's albums they're on. Album teams are managed on each
// album's page ("Manage team"); this screen is the directory.
import React from "react";
import { useRouter } from "next/navigation";
import { Stage } from "../../Stage";
import { listPhotographers, listAlbums, albumRole, formatDate } from "../../../lib/api";
import { useLoad, useRequireUser } from "../../../lib/hooks";
import { DashboardFrame } from "../DashboardRail";
import { C, Card, RoleBadge, fmt } from "../ui";
import { LoadingLabel, Skeleton } from "../../Skeleton";

const X = 99;
const W = 1770;
const TH = { textAlign: "left", padding: "14px 16px 10px", fontWeight: 500, fontSize: 11.5, letterSpacing: "0.3px", textTransform: "uppercase", color: C.muted, borderBottom: `1px solid ${C.line}`, position: "sticky", top: 0, background: "#fff" };
const TD = { padding: "0 16px", height: 58, fontSize: 14, color: C.text, borderBottom: "1px solid rgb(245,245,247)", whiteSpace: "nowrap", fontVariantNumeric: "tabular-nums" };
const NUM = { ...TD, textAlign: "right" };

export default function TeamScreen() {
  const router = useRouter();
  const user = useRequireUser();
  const { data: people, error } = useLoad(() => (user ? listPhotographers() : Promise.resolve(undefined)), [user?.id]);
  const { data: albums } = useLoad(listAlbums, []);

  // My albums (owned or on the team), to show who works with me where.
  const myAlbums = (albums || []).filter((a) => albumRole(a, user) !== "viewer");
  const sharedWith = (personId) => myAlbums.filter((a) => a.owner?.id === personId || a.members.some((m) => m.id === personId));
  const sorted = [...(people || [])].sort((a, b) => (b.isMe - a.isMe) || (sharedWith(b.id).length - sharedWith(a.id).length) || (b.photos - a.photos));

  return (
    <Stage width={1920} height={1080}>
      <DashboardFrame active="team" crumb="Photographers" user={user}>
        <div style={{ position: "absolute", left: X, top: 62, width: W }}>
          <h1 style={{ margin: 0, fontFamily: "var(--font-compact)", fontWeight: 600, fontSize: 30, letterSpacing: "-0.6px", color: "rgb(0,0,0)" }}>Photographers</h1>
          <div style={{ marginTop: 6, fontSize: 14, color: error ? C.red : C.muted }}>
            {error ? error.message : people ? `${people.length} ${people.length === 1 ? "account" : "accounts"} · add someone to an album's team from the album's page (Manage team)` : <Skeleton inline w={320} h={12} />}
          </div>
        </div>

        <Card style={{ left: X, top: 140, width: W, height: 910, padding: "0 12px 12px", overflowY: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontFamily: "var(--font-body)" }}>
            <thead>
              <tr>
                <th style={TH}>Photographer</th>
                <th style={TH}>Joined</th>
                <th style={{ ...TH, textAlign: "right" }}>Own albums</th>
                <th style={{ ...TH, textAlign: "right" }}>On teams</th>
                <th style={{ ...TH, textAlign: "right" }}>Pictures</th>
                <th style={{ ...TH, paddingLeft: 40 }}>Works with you on</th>
              </tr>
            </thead>
            <tbody>
              {!people && !error && Array.from({ length: 6 }, (_, i) => (
                <tr key={`sk${i}`} aria-hidden="true">
                  <td style={TD}><span style={{ display: "inline-flex", alignItems: "center", gap: 12 }}><Skeleton w={36} h={36} r={18} /><span style={{ display: "flex", flexDirection: "column", gap: 7 }}><Skeleton w={[130, 110, 150, 120, 140, 100][i]} h={13} /><Skeleton w={90} h={10} /></span></span></td>
                  <td style={TD}><Skeleton w={110} h={12} /></td>
                  <td style={NUM}><Skeleton w={20} h={12} style={{ marginLeft: "auto" }} /></td>
                  <td style={NUM}><Skeleton w={20} h={12} style={{ marginLeft: "auto" }} /></td>
                  <td style={NUM}><Skeleton w={30} h={12} style={{ marginLeft: "auto" }} /></td>
                  <td style={{ ...TD, paddingLeft: 40 }}><Skeleton w={[180, 0, 120, 0, 160, 0][i] || 110} h={12} /></td>
                </tr>
              ))}
              {!people && <tr><td><LoadingLabel>Loading photographers…</LoadingLabel></td></tr>}
              {sorted.map((p) => {
                const shared = sharedWith(p.id);
                return (
                  <tr key={p.id}>
                    <td style={TD}>
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 12 }}>
                        <span style={{ width: 36, height: 36, borderRadius: "50%", background: p.isMe ? "rgb(232,242,255)" : "rgb(255,240,247)", color: p.isMe ? C.blue : C.pink, display: "inline-flex", alignItems: "center", justifyContent: "center", fontWeight: 600, fontSize: 15 }}>
                          {p.displayName.slice(0, 1).toUpperCase()}
                        </span>
                        <span>
                          <span style={{ fontWeight: 600, color: C.ink }}>{p.displayName}</span>
                          {p.isMe && <span style={{ marginLeft: 8, fontSize: 12, color: C.muted }}>you</span>}
                          <span style={{ display: "block", fontSize: 12.5, color: C.muted }}>@{p.username}</span>
                        </span>
                      </span>
                    </td>
                    <td style={{ ...TD, color: C.muted }}>{formatDate(p.joinedAt)}</td>
                    <td style={NUM}>{fmt(p.ownedAlbums)}</td>
                    <td style={NUM}>{fmt(p.memberAlbums)}</td>
                    <td style={NUM}>{fmt(p.photos)}</td>
                    <td style={{ ...TD, paddingLeft: 40, whiteSpace: "normal" }}>
                      {p.isMe ? (
                        <span style={{ color: C.faint }}>—</span>
                      ) : shared.length ? (
                        <span style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                          {shared.map((a) => (
                            <button key={a.id} type="button" onClick={() => router.push(`/dashboard/album/${a.id}`)} style={{ display: "inline-flex", alignItems: "center", gap: 6, height: 28, padding: "0 10px", borderRadius: 14, border: `1px solid ${C.line}`, background: "#fff", fontFamily: "inherit", fontSize: 12.5, color: C.text, cursor: "pointer" }}>
                              <span style={{ width: 8, height: 8, borderRadius: "50%", background: `linear-gradient(135deg, ${a.colorFrom}, ${a.colorTo})` }} />
                              {a.title}
                              <RoleBadge role={a.owner?.id === p.id ? "owner" : "member"} />
                            </button>
                          ))}
                        </span>
                      ) : (
                        <span style={{ color: C.faint }}>Not on your albums</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Card>
      </DashboardFrame>
    </Stage>
  );
}
