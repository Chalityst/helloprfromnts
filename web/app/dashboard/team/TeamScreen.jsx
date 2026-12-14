"use client";
// HELLOPRFROMNTS — Dashboard › Photographers.
// No design template exists for this screen; it reuses the dashboard frame and
// the "Latest Albums" panel styling. Album teams are managed on each album's
// page (the owner's "Team" panel); this screen is the directory.
import React from "react";
import { useRouter } from "next/navigation";
import { Stage } from "../../Stage";
import { Icon } from "../../../ds";
import { listPhotographers, listAlbums, albumRole, formatDate } from "../../../lib/api";
import { useLoad, useRequireUser } from "../../../lib/hooks";
import { DashboardFrame } from "../DashboardRail";

const TH = { textAlign: "left", padding: "10px 16px", fontWeight: 500, fontSize: 12, letterSpacing: "0.4px", textTransform: "uppercase", color: "rgb(144,144,144)", borderBottom: "1px solid rgb(238,238,238)" };
const TD = { padding: "12px 16px", fontSize: 14, color: "rgb(60,60,60)", borderBottom: "1px solid rgb(245,245,245)", whiteSpace: "nowrap" };

export default function TeamScreen() {
  const router = useRouter();
  const user = useRequireUser();
  const { data: people, error } = useLoad(() => (user ? listPhotographers() : Promise.resolve(undefined)), [user?.id]);
  const { data: albums } = useLoad(listAlbums, []);

  // Teams of the albums the signed-in photographer owns, to show who works with them.
  const myAlbums = (albums || []).filter((a) => albumRole(a, user) === "owner");
  const teamsOf = (personId) => myAlbums.filter((a) => a.members.some((m) => m.id === personId)).map((a) => a.title);

  return (
    <Stage width={1920} height={1080}>
      <DashboardFrame active="team" crumb="Photographers" user={user}>
        <h1 style={{ position: "absolute", left: 93, top: 66, margin: 0, fontFamily: "var(--font-compact)", fontWeight: 500, fontSize: 32, letterSpacing: "-0.5px", color: "rgb(0,0,0)" }}>Photographers</h1>
        <div style={{ position: "absolute", left: 95, top: 112, fontWeight: 300, fontSize: 14, color: error ? "rgb(236,40,78)" : "rgb(150,150,150)" }}>
          {error ? error.message : people ? `${people.length} ${people.length === 1 ? "account" : "accounts"} · add photographers to an album from its Team panel` : "Loading…"}
        </div>

        <div style={{ position: "absolute", left: 99, top: 148, width: 1770, height: 900, overflowY: "auto", borderRadius: 20, background: "rgb(250,250,250)", boxShadow: "inset 0 0 0 1px rgb(248,242,242)" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontFamily: "var(--font-body)" }}>
            <thead>
              <tr>
                <th style={TH}>Photographer</th>
                <th style={TH}>Joined</th>
                <th style={{ ...TH, textAlign: "right" }}>Own albums</th>
                <th style={{ ...TH, textAlign: "right" }}>Team of</th>
                <th style={{ ...TH, textAlign: "right" }}>Pictures</th>
                <th style={TH}>On your albums</th>
              </tr>
            </thead>
            <tbody>
              {(people || []).map((p) => {
                const shared = teamsOf(p.id);
                return (
                  <tr key={p.id}>
                    <td style={TD}>
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
                        <span style={{ width: 30, height: 30, borderRadius: "50%", background: "rgb(248,245,245)", display: "inline-flex", alignItems: "center", justifyContent: "center", color: "rgb(183,183,183)" }}><Icon name="smile" size={24} /></span>
                        <span>
                          <span style={{ fontWeight: 600, color: "rgb(255,115,176)" }}>{p.displayName}</span>
                          {p.isMe && <span style={{ marginLeft: 6, fontSize: 12, color: "rgb(150,150,150)" }}>(you)</span>}
                          <div style={{ fontSize: 12, color: "rgb(160,160,160)" }}>@{p.username}</div>
                        </span>
                      </span>
                    </td>
                    <td style={TD}>{formatDate(p.joinedAt)}</td>
                    <td style={{ ...TD, textAlign: "right" }}>{p.ownedAlbums}</td>
                    <td style={{ ...TD, textAlign: "right" }}>{p.memberAlbums}</td>
                    <td style={{ ...TD, textAlign: "right" }}>{p.photos.toLocaleString()}</td>
                    <td style={{ ...TD, whiteSpace: "normal", color: "rgb(120,120,120)" }}>
                      {p.isMe ? "—" : shared.length ? shared.join(", ") : <span style={{ color: "rgb(190,190,190)" }}>Not on your albums</span>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {myAlbums.length > 0 && (
            <div style={{ padding: "18px 16px", fontSize: 13, color: "rgb(150,150,150)" }}>
              Manage a team:{" "}
              {myAlbums.map((a, i) => (
                <React.Fragment key={a.id}>
                  {i > 0 && " · "}
                  <span onClick={() => router.push(`/dashboard/album/${a.id}`)} style={{ color: "rgb(6,126,254)", cursor: "pointer" }}>{a.title}</span>
                </React.Fragment>
              ))}
            </div>
          )}
        </div>
      </DashboardFrame>
    </Stage>
  );
}
