"use client";
// HELLOPRFROMNTS — Dashboard › Albums collection.
// The design project has no template for this screen (only the public
// templates/albums, the album detail templates/dashboard, and dashboard-home),
// so it is assembled from existing vocabulary: the dashboard shell from
// DashboardHome/Dashboard plus the 343x238 cover tile used by "Latest Albums".
import React from "react";
import { useRouter } from "next/navigation";
import { Stage } from "../../Stage";
import { listAlbums, createAlbum, formatDate, albumRole } from "../../../lib/api";
import { useEscape, useLoad, useRequireUser, useToast } from "../../../lib/hooks";
import { Toast } from "../AccountChips";
import { LoadingLabel, Skeleton } from "../../Skeleton";
import { DashboardFrame } from "../DashboardRail";

function AlbumTile({ album, role, onClick }) {
  return (
    <div role="link" tabIndex={0} aria-label={album.title} className="album-tile" onKeyDown={(e) => e.key === "Enter" && onClick()} onClick={onClick} style={{ position: "relative", width: 343, height: 238, borderRadius: 18.0339, boxShadow: "inset 0 0 0 1px rgb(221,221,221)", overflow: "hidden", background: album.coverPhotoUrl ? `url(${album.coverPhotoUrl}) center / cover no-repeat` : `linear-gradient(135deg, ${album.colorFrom}, ${album.colorTo})`, cursor: "pointer" }}>
      {role !== "viewer" && (
        <span style={{ position: "absolute", left: 12, top: 12, padding: "3px 9px", borderRadius: 1441, background: "rgba(255,255,255,0.9)", fontFamily: "var(--font-compact)", fontWeight: 600, fontSize: 11, color: role === "owner" ? "rgb(255,78,143)" : "rgb(6,126,254)" }}>{role === "owner" ? "Owner" : "Team"}</span>
      )}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 96, background: "linear-gradient(180deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.95) 55%)" }}></div>
      <div style={{ position: "absolute", left: 16, right: 16, bottom: 12 }}>
        <div style={{ fontFamily: "var(--font-compact)", fontWeight: 600, fontSize: 16, letterSpacing: "-0.3px", color: "rgb(20,20,20)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{album.title}</div>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 3, fontFamily: "var(--font-compact)", fontSize: 12.5, color: "rgb(110,110,110)" }}>
          <span>{album.photoCount} {album.photoCount === 1 ? "picture" : "pictures"}</span><span>·</span><span>{formatDate(album.createdAt)}</span>
          {album.owner && <span style={{ marginLeft: "auto", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>by {album.owner.displayName}</span>}
        </div>
      </div>
    </div>
  );
}

const INPUT = { width: "100%", height: 40, boxSizing: "border-box", padding: "0 14px", borderRadius: 10, border: "0.8px solid rgb(225,225,225)", outline: "none", fontFamily: "var(--font-compact)", fontSize: 14, color: "rgb(27,27,27)" };
const LABEL = { display: "block", marginBottom: 6, fontFamily: "var(--font-compact)", fontSize: 12, color: "rgb(130,130,130)" };

/** Create-album dialog: title, description, team colour gradient. */
function CreateAlbumDialog({ onClose, onCreated }) {
  const [form, setForm] = React.useState({ title: "", description: "", colorFrom: "#FF4E8F", colorTo: "#067EFE" });
  const [error, setError] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  useEscape(onClose);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) { setError("Give the album a title"); return; }
    setBusy(true);
    setError("");
    try {
      const album = await createAlbum({
        title: form.title.trim(),
        description: form.description.trim() || null,
        colorFrom: form.colorFrom.toUpperCase(),
        colorTo: form.colorTo.toUpperCase(),
      });
      onCreated(album);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <div onClick={onClose} style={{ position: "absolute", inset: 0, zIndex: 80, background: "rgba(20,20,20,0.35)", backdropFilter: "blur(3px)", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <form role="dialog" aria-modal="true" aria-label="New album" onClick={(e) => e.stopPropagation()} onSubmit={submit} style={{ width: 440, padding: 26, borderRadius: 20, background: "#fff", boxShadow: "0px 20px 60px -10px rgba(0,0,0,0.35)", display: "flex", flexDirection: "column", gap: 16 }}>
        <div style={{ fontFamily: "var(--font-ui)", fontWeight: 590, fontSize: 20, color: "rgb(20,20,20)" }}>New album</div>
        <label><span style={LABEL}>Title</span><input autoFocus maxLength={255} value={form.title} onChange={set("title")} placeholder="Dokkeaw Games 2027" style={INPUT} /></label>
        <label><span style={LABEL}>Description</span><textarea maxLength={2000} value={form.description} onChange={set("description")} rows={3} style={{ ...INPUT, height: "auto", padding: "10px 14px", resize: "none" }} /></label>
        <div>
          <span style={LABEL}>Cover colours</span>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <input type="color" value={form.colorFrom} onChange={set("colorFrom")} style={{ width: 40, height: 32, border: 0, background: "none", cursor: "pointer" }} />
            <input type="color" value={form.colorTo} onChange={set("colorTo")} style={{ width: 40, height: 32, border: 0, background: "none", cursor: "pointer" }} />
            <div style={{ flex: 1, height: 32, borderRadius: 8, background: `linear-gradient(90deg, ${form.colorFrom}, ${form.colorTo})` }}></div>
          </div>
        </div>
        {error && <div style={{ fontFamily: "var(--font-compact)", fontSize: 13, color: "rgb(236,40,78)" }}>{error}</div>}
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 4 }}>
          <button type="button" onClick={onClose} style={{ height: 38, padding: "0 18px", borderRadius: 1441, border: "0.8px solid rgb(232,232,232)", background: "#fff", fontFamily: "var(--font-compact)", fontWeight: 500, fontSize: 13, color: "rgb(60,60,60)", cursor: "pointer" }}>Cancel</button>
          <button type="submit" disabled={busy} style={{ height: 38, padding: "0 20px", borderRadius: 1441, border: 0, background: "rgb(255,78,143)", fontFamily: "var(--font-compact)", fontWeight: 600, fontSize: 13, color: "#fff", cursor: busy ? "progress" : "pointer", boxShadow: "0px 2px 6px -1px rgba(255,78,143,0.45)" }}>{busy ? "Creating…" : "Create Album"}</button>
        </div>
      </form>
    </div>
  );
}

export default function AlbumsCollectionScreen() {
  const router = useRouter();
  const user = useRequireUser();
  const [toast, flash] = useToast();
  const [creating, setCreating] = React.useState(false);
  // "New album" on the dashboard home links here with ?new=1.
  React.useEffect(() => {
    if (new URLSearchParams(window.location.search).has("new")) {
      setCreating(true);
      window.history.replaceState(null, "", window.location.pathname);
    }
  }, []);
  const { data: albums, error } = useLoad(listAlbums, []);
  const list = albums || [];
  const [filter, setFilter] = React.useState("all");
  const [query, setQuery] = React.useState("");
  const yours = list.filter((a) => albumRole(a, user) !== "viewer");
  const q = query.trim().toLowerCase();
  const shown = (filter === "yours" ? yours : filter === "others" ? list.filter((a) => !yours.includes(a)) : list)
    .filter((a) => !q || a.title.toLowerCase().includes(q) || (a.description || "").toLowerCase().includes(q));

  return (
    <Stage width={1920} height={1080}>
      <DashboardFrame active="albums" crumb="Albums" user={user}>
        <style>{`
          .album-tile { transition: transform .15s ease, box-shadow .15s ease; }
          .album-tile:hover, .album-tile:focus-visible { transform: translateY(-2px); box-shadow: inset 0 0 0 1px rgb(221,221,221), 0 10px 24px -12px rgba(0,0,0,0.25) !important; }
          .album-tile:focus-visible { outline: 2px solid rgb(6,126,254); outline-offset: 2px; }
          @media (prefers-reduced-motion: reduce) { .album-tile { transition: none; } }
        `}</style>
        <div style={{ position: "absolute", left: 99, top: 62, width: 1770, display: "flex", alignItems: "flex-end", justifyContent: "space-between" }}>
          <div>
            <h1 style={{ margin: 0, fontFamily: "var(--font-compact)", fontWeight: 600, fontSize: 30, letterSpacing: "-0.6px", color: "rgb(0,0,0)" }}>Albums</h1>
            <div style={{ marginTop: 6, fontSize: 14, color: error ? "rgb(236,40,78)" : "rgb(144,144,144)" }}>
              {error ? error.message : albums ? `${list.length} ${list.length === 1 ? "album" : "albums"} · ${yours.length} yours` : <Skeleton inline w={130} h={12} />}
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <input type="search" aria-label="Search albums" placeholder="Search albums" value={query} onChange={(e) => setQuery(e.target.value)} style={{ width: 260, height: 38, boxSizing: "border-box", padding: "0 14px", borderRadius: 1441, border: "1px solid rgb(236,236,238)", outline: "none", fontFamily: "var(--font-compact)", fontSize: 14, color: "rgb(27,27,27)" }} />
            <div role="tablist" aria-label="Which albums" style={{ display: "flex", padding: 3, borderRadius: 1441, background: "rgb(244,244,246)" }}>
              {[["all", "All"], ["yours", "Yours"], ["others", "Others"]].map(([key, label]) => (
                <button key={key} type="button" role="tab" aria-selected={filter === key} onClick={() => setFilter(key)} style={{ height: 32, padding: "0 16px", border: 0, borderRadius: 1441, background: filter === key ? "#fff" : "transparent", boxShadow: filter === key ? "0 1px 3px rgba(0,0,0,0.1)" : "none", fontFamily: "var(--font-compact)", fontWeight: filter === key ? 600 : 500, fontSize: 13, color: filter === key ? "rgb(27,27,27)" : "rgb(120,120,120)", cursor: "pointer" }}>{label}</button>
              ))}
            </div>
            <button
              onClick={() => setCreating(true)}
              style={{ height: 38, padding: "0 18px", border: 0, borderRadius: 1441, background: "rgb(255,78,143)", fontFamily: "var(--font-compact)", fontWeight: 600, fontSize: 14, color: "rgb(255,255,255)", cursor: "pointer", boxShadow: "0 4px 12px -4px rgba(255,78,143,0.55)", display: "flex", alignItems: "center", gap: 8 }}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" style={{ width: 16, height: 16, display: "block" }} aria-hidden="true">
                <path d="M12 5 V19" /><path d="M5 12 H19" />
              </svg>
              New album
            </button>
          </div>
        </div>

        {/* Collection grid */}
        <div style={{ position: "absolute", left: 99, top: 140, width: 1790, height: 910, padding: "4px 0 20px", boxSizing: "border-box", overflowY: "auto", display: "grid", gridTemplateColumns: "repeat(5, 343px)", gridAutoRows: "238px", gap: "20px 13px", alignContent: "start" }}>
          {!albums && !error && (
            <>
              <LoadingLabel>Loading albums…</LoadingLabel>
              {Array.from({ length: 8 }, (_, i) => (
                <div key={`sk${i}`} aria-hidden="true" style={{ position: "relative", width: 343, height: 238, borderRadius: 18.0339, overflow: "hidden", boxShadow: "inset 0 0 0 1px rgb(236,236,238)" }}>
                  <Skeleton w="100%" h={160} r={0} />
                  <Skeleton w={[180, 140, 200, 160, 150, 190, 130, 170][i]} h={15} style={{ position: "absolute", left: 16, bottom: 36 }} />
                  <Skeleton w={150} h={11} style={{ position: "absolute", left: 16, bottom: 16 }} />
                </div>
              ))}
            </>
          )}
          {shown.map((a) => (
            <AlbumTile key={a.id} album={a} role={albumRole(a, user)} onClick={() => router.push(`/dashboard/album/${a.id}`)} />
          ))}
          {albums && filter !== "others" && !query && (
            <button type="button" onClick={() => setCreating(true)} style={{ width: 343, height: 238, borderRadius: 18.0339, border: "1.5px dashed rgb(220,220,226)", background: "rgb(252,252,253)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10, fontFamily: "var(--font-compact)", fontSize: 14, fontWeight: 500, color: "rgb(150,150,150)", cursor: "pointer" }}>
              <span style={{ width: 44, height: 44, borderRadius: 14, background: "rgb(255,240,247)", color: "rgb(255,78,143)", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 26, lineHeight: 1 }}>+</span>
              New album
            </button>
          )}
          {albums && !shown.length && (filter === "others" || query) && (
            <div style={{ gridColumn: "1 / -1", padding: 40, textAlign: "center", fontFamily: "var(--font-compact)", fontSize: 14, color: "rgb(150,150,150)" }}>
              {query ? `No albums match “${query}”.` : "No albums by other photographers."}
            </div>
          )}
        </div>

        {creating && (
          <CreateAlbumDialog
            onClose={() => setCreating(false)}
            onCreated={(album) => { flash(`Created “${album.title}”`); router.push(`/dashboard/album/${album.id}`); }}
          />
        )}

        <Toast message={toast} />
      </DashboardFrame>
    </Stage>
  );
}
