"use client";
// HELLOPRFROMNTS — Album gallery.
// Ported verbatim from the Claude Design project's templates/gallery/Gallery.dc.html
// (Figma Gallery_Helloprfromnts, 1920x1080): photo grid with select mode,
// download bar, "Find Your Selfies" panel, lightbox and toast.
//
// Data: with `albumId` the grid shows that album's photos (GET /api/albums/{id}/photos);
// without one (/gallery) it shows random highlights from every album. "Find Your
// Selfies" sends 1–3 selfies to POST /api/search/face and swaps the grid for the
// matches until the visitor goes back to the album.
import React from "react";
import { useRouter } from "next/navigation";
import { Stage } from "../Stage";
import { Icon } from "../../ds";
import {
  getAlbum, listPhotos, randomPhotos, searchByFace, downloadPhoto, recordAlbumView, recordDownload,
  formatDate, photoName, QUALITY_LABELS,
} from "../../lib/api";
import { useEscape, useLoad, useToast } from "../../lib/hooks";
import { LoadingLabel, Skeleton } from "../Skeleton";

const PILL = { height: 36, padding: "0 18px", borderRadius: 1441, fontFamily: "var(--font-compact)", fontWeight: 500, fontSize: 13, cursor: "pointer" };
const MAX_SELFIES = 3;

/** API photo (or face-search hit) → what a grid card shows. */
const toCard = (p) => ({
  id: p.id,
  albumId: p.albumId,
  url: p.url,
  name: photoName(p),
  date: formatDate(p.takenAt || p.createdAt),
  warnings: p.qualityWarnings || [],
  processing: p.status && p.status !== "READY",
  confidence: p.confidence,
});

const warningText = (w) => w.map((x) => QUALITY_LABELS[x] || x).join(" · ");

/** @param {{ albumId?: string }} props */
export default function GalleryScreen({ albumId }) {
  const router = useRouter();
  const [selectMode, setSelectMode] = React.useState(false);
  const [sel, setSel] = React.useState([]);
  const [lightbox, setLightbox] = React.useState(null);
  const [toast, flash] = useToast(2600);
  const [selfiePanel, setSelfiePanel] = React.useState(false);
  const [matches, setMatches] = React.useState(null); // null = not searching
  const [searching, setSearching] = React.useState(false);
  const uploadInput = React.useRef(null);
  const cameraInput = React.useRef(null);

  const album = useLoad(() => (albumId ? getAlbum(albumId) : Promise.resolve(null)), [albumId]);
  // Counted once per visitor per half hour by the API (for the photographers' statistics).
  React.useEffect(() => { if (albumId) recordAlbumView(albumId); }, [albumId]);
  useEscape(() => { setLightbox(null); setSelfiePanel(false); }, lightbox != null || selfiePanel);
  const photos = useLoad(() => (albumId ? listPhotos(albumId) : randomPhotos(50)), [albumId]);

  const albumPhotos = React.useMemo(() => (photos.data || []).map(toCard), [photos.data]);
  const shown = matches ?? albumPhotos;
  const lb = lightbox == null ? null : shown.find((p) => p.id === lightbox);
  const hasSelection = sel.length > 0;
  const allLabel = sel.length === shown.length && shown.length > 0 ? "Clear All" : "Select All";
  const title = albumId ? album.data?.title ?? "…" : "Highlights";
  const loadError = album.error || photos.error;

  const onCardClick = (p) => {
    if (selectMode) {
      setSel((s) => (s.includes(p.id) ? s.filter((x) => x !== p.id) : [...s, p.id]));
    } else {
      setLightbox(p.id);
    }
  };

  const exitSelect = () => { setSelectMode(false); setSel([]); };

  const download = async (cards) => {
    flash(cards.length === 1 ? `Downloading ${cards[0].name}…` : `Downloading ${cards.length} pictures…`);
    let failed = 0;
    for (const c of cards) {
      try { await downloadPhoto(c); recordDownload(c.id); } catch { failed++; }
    }
    flash(failed ? `${failed} of ${cards.length} downloads failed` : cards.length === 1 ? "Downloaded" : `Downloaded ${cards.length} pictures`);
  };

  const onSelfies = async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    if (!files.length) return;
    if (files.length > MAX_SELFIES) {
      flash(`Pick up to ${MAX_SELFIES} photos of your face`);
      return;
    }
    setSelfiePanel(false);
    setSearching(true);
    flash("Looking for your face in every album…");
    try {
      const res = await searchByFace(files);
      // Matches in this album first, then the rest, each by confidence (the API already sorts by it).
      const hits = res.results.map((r) => toCard({ id: r.photoId, albumId: r.albumId, url: r.photoUrl, confidence: r.confidence }));
      const ordered = albumId ? [...hits.filter((h) => h.albumId === albumId), ...hits.filter((h) => h.albumId !== albumId)] : hits;
      exitSelect();
      setMatches(ordered);
      const warn = res.queryWarnings.length ? ` (your selfie: ${warningText(res.queryWarnings).toLowerCase()})` : "";
      flash(ordered.length ? `Found you in ${ordered.length} ${ordered.length === 1 ? "picture" : "pictures"}${warn}` : `No matches${warn} — try a clearer, front-facing selfie`);
    } catch (err) {
      flash(err.message);
    } finally {
      setSearching(false);
    }
  };

  const countLabel = matches
    ? `${matches.length} ${matches.length === 1 ? "match" : "matches"}`
    : photos.loading && !photos.data ? "Loading…" : `${albumPhotos.length} pictures`;

  return (
    <Stage width={1920} height={1080}>
      <div style={{ position: "relative", width: 1920, height: 1080, background: "rgb(250,250,250)", overflow: "hidden", fontFamily: "var(--font-compact)" }}>
        <style>{`
          .gl-ghost:hover { border-color: rgb(255,78,143) !important; color: rgb(255,78,143) !important; }
          .gl-neutral:hover { border-color: rgb(42,42,42) !important; }
          .gl-selfie:hover { box-shadow: 0px 1px 2px 0px rgba(0,0,0,0.06), 0px 16px 30px -10px rgba(0,0,0,0.22), inset 0 1px 0 0 rgba(255,255,255,0.95), inset 0 0 0 0.5px rgba(0,0,0,0.04) !important; }
        `}</style>
        <input ref={uploadInput} type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={onSelfies} />
        <input ref={cameraInput} type="file" accept="image/jpeg,image/png,image/webp" capture="user" hidden onChange={onSelfies} />

        {/* Profile block */}
        <div style={{ position: "absolute", left: 11, top: 6, width: 356, height: 60.966 }}>
          <div style={{ position: "absolute", left: 0, top: 6.025, width: 46.648, height: 46.648, borderRadius: 6.547, background: "rgb(255,251,253)", boxShadow: "inset 0 0 0 0.818px rgb(232,232,232)" }}></div>
          <img src="/assets/hello_logo.png" style={{ position: "absolute", left: 7.365, top: 12.572, width: 32.736, height: 32.736 }} alt="HELLOPRFROMNTS logo" />
          <span style={{ position: "absolute", left: 54.014, top: 0, fontWeight: 600, fontSize: 14, lineHeight: "41.852px", color: "rgb(0,0,0)", whiteSpace: "nowrap" }}>HELLOPRFROMNTS</span>
          <span style={{ position: "absolute", left: 54, top: 18, fontWeight: 300, fontSize: 14, lineHeight: "41.852px", color: "rgb(0,0,0)", whiteSpace: "nowrap" }}>Narathiwat School</span>
        </div>

        {/* Sidebar nav */}
        <span style={{ position: "absolute", left: 28, top: 126, fontWeight: 300, fontSize: 14, color: "rgb(130,130,130)" }}>General</span>
        <div onClick={() => router.push("/")} style={{ position: "absolute", left: 28, top: 158, width: 215, height: 38, borderRadius: 8, background: "rgb(255,255,255)", boxShadow: "0px 1px 3px -1px rgba(0,0,0,0.08)", cursor: "pointer" }}></div>
        <span style={{ position: "absolute", left: 38, top: 165, color: "rgba(0,0,0,0.65)", pointerEvents: "none" }}><Icon name="house" size={24} /></span>
        <span style={{ position: "absolute", left: 72, top: 166, fontWeight: 400, fontSize: 14, lineHeight: "24px", color: "rgb(42,42,42)", pointerEvents: "none" }}>Home</span>
        <div onClick={() => router.push("/albums")} style={{ position: "absolute", left: 28, top: 204, width: 215, height: 38, borderRadius: 8, cursor: "pointer" }}></div>
        <span style={{ position: "absolute", left: 38, top: 211, color: "rgba(0,0,0,0.65)", pointerEvents: "none" }}><Icon name="file-image" size={24} /></span>
        <span style={{ position: "absolute", left: 72, top: 212, fontWeight: 400, fontSize: 14, lineHeight: "24px", color: "rgb(42,42,42)", pointerEvents: "none" }}>Albums</span>

        {/* Main panel */}
        <div style={{ position: "absolute", left: 273, top: 9, width: 1629, height: 1054, borderRadius: 26, background: "rgb(255,255,255)", boxShadow: "0px 0px 4px 0px rgba(0,0,0,0.06)" }}></div>
        <div style={{ position: "absolute", left: 0, top: 74, width: 1920, borderTop: "0.5px solid rgb(232,232,232)" }}></div>

        {/* Back / forward + breadcrumb */}
        <svg role="button" aria-label="Back" onClick={() => (matches ? setMatches(null) : router.push("/albums"))} viewBox="0 0 24 24" fill="none" stroke="rgb(114,114,114)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ position: "absolute", left: 302, top: 30, width: 20, height: 20, cursor: "pointer" }}><path d="M15 5 L8 12 L15 19" /></svg>
        <svg viewBox="0 0 24 24" fill="none" stroke="rgb(188,185,185)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ position: "absolute", left: 326, top: 30, width: 20, height: 20 }}><path d="M9 5 L16 12 L9 19" /></svg>
        <span style={{ position: "absolute", left: 353, top: 19, fontWeight: 500, fontSize: 16, lineHeight: "41.852px", color: "rgb(42,42,42)", whiteSpace: "nowrap" }}>
          <span onClick={() => router.push("/albums")} style={{ cursor: "pointer" }}>Albums</span> / {title}{matches ? " / Your pictures" : ""}
        </span>
        <span style={{ position: "absolute", right: 42, top: 30, fontWeight: 300, fontSize: 13, lineHeight: "20px", color: "rgb(150,150,150)", whiteSpace: "nowrap" }}>{countLabel}</span>

        {/* Toolbar */}
        <div style={{ position: "absolute", left: 309, top: 98, display: "flex", alignItems: "center", gap: 10 }}>
          {matches && (
            <button className="gl-neutral" onClick={() => { exitSelect(); setMatches(null); }} style={{ ...PILL, border: "0.8px solid rgb(232,232,232)", background: "rgb(255,255,255)", color: "rgb(60,60,60)" }}>← Back to {albumId ? "album" : "highlights"}</button>
          )}
          {!selectMode && shown.length > 0 && (
            <button className="gl-ghost" onClick={() => setSelectMode(true)} style={{ ...PILL, border: "0.8px solid rgb(232,232,232)", background: "rgb(255,255,255)", color: "rgb(60,60,60)" }}>Select</button>
          )}
          {selectMode && (
            <button onClick={exitSelect} style={{ ...PILL, border: 0, background: "rgb(42,42,42)", color: "rgb(255,255,255)" }}>Done</button>
          )}
          {selectMode && (
            <button className="gl-neutral" onClick={() => setSel((s) => (s.length === shown.length ? [] : shown.map((p) => p.id)))} style={{ ...PILL, border: "0.8px solid rgb(232,232,232)", background: "rgb(255,255,255)", color: "rgb(60,60,60)" }}>{allLabel}</button>
          )}
          {hasSelection && (
            <button onClick={() => download(shown.filter((p) => sel.includes(p.id)))} style={{ ...PILL, padding: "0 20px", border: 0, background: "rgb(255,78,143)", fontWeight: 600, color: "rgb(255,255,255)", boxShadow: "0px 2px 6px -1px rgba(255,78,143,0.45)" }}>Download {sel.length}</button>
          )}
        </div>

        {/* Find Your Selfies pill */}
        <div className="gl-selfie" onClick={() => !searching && setSelfiePanel((v) => !v)} style={{ position: "absolute", left: 1615, top: 95, zIndex: 30, width: 263.118, height: 49, borderRadius: 1441.177, background: "linear-gradient(180deg,rgba(255,255,255,0.96) 0%,rgba(243,243,243,0.86) 100%)", backdropFilter: "blur(16px) saturate(180%)", WebkitBackdropFilter: "blur(16px) saturate(180%)", boxShadow: "0px 1px 2px 0px rgba(0,0,0,0.06),0px 12px 26px -10px rgba(0,0,0,0.18),inset 0 1px 0 0 rgba(255,255,255,0.95),inset 0 0 0 0.5px rgba(0,0,0,0.04)", display: "flex", alignItems: "center", gap: 11, padding: "8.647px 16px 8.647px 20.176px", boxSizing: "border-box", cursor: searching ? "progress" : "pointer", opacity: searching ? 0.7 : 1 }}>
          <svg viewBox="0 0 24 24" fill="none" stroke="rgb(20,20,20)" strokeWidth="3" strokeLinecap="butt" style={{ width: 21, height: 21, flex: "none", display: "block" }}>
            <path d="M3.5 9 L3.5 8 A4.5 4.5 0 0 1 8 3.5 L9 3.5" /><path d="M10.2 3.5 L13.8 3.5" />
            <path d="M15 3.5 L16 3.5 A4.5 4.5 0 0 1 20.5 8 L20.5 9" /><path d="M20.5 10.2 L20.5 13.8" />
            <path d="M20.5 15 L20.5 16 A4.5 4.5 0 0 1 16 20.5 L15 20.5" /><path d="M13.8 20.5 L10.2 20.5" />
            <path d="M9 20.5 L8 20.5 A4.5 4.5 0 0 1 3.5 16 L3.5 15" /><path d="M3.5 13.8 L3.5 10.2" />
          </svg>
          <span style={{ fontFamily: "var(--font-ui)", fontWeight: 590, fontSize: 22, letterSpacing: "-0.4px", color: "rgb(20,20,20)", whiteSpace: "nowrap" }}>{searching ? "Searching…" : "Find Your Selfies"}</span>
          <svg viewBox="0 0 24 24" fill="none" stroke="rgb(105,105,105)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ marginLeft: "auto", width: 27, height: 27, flex: "none", display: "block" }}><path d="M9 3.5 L17.5 12 L9 20.5" /></svg>
        </div>

        {/* Selfie panel */}
        {selfiePanel && (
          <div style={{ position: "absolute", left: 1583, top: 157, zIndex: 30, width: 296, borderRadius: 22, background: "rgb(255,255,255)", boxShadow: "0px 18px 44px -14px rgba(0,0,0,0.25),inset 0 0 0 0.5px rgb(235,235,235)", padding: 22, boxSizing: "border-box" }}>
            <div style={{ position: "absolute", left: 236, top: -9, width: 18, height: 18, background: "rgb(255,255,255)", transform: "rotate(45deg)", borderRadius: 3 }}></div>
            <div style={{ position: "relative", fontFamily: "var(--font-ui)", fontWeight: 590, fontSize: 17, color: "rgb(20,20,20)" }}>Find your selfies</div>
            <div style={{ position: "relative", marginTop: 6, fontFamily: "var(--font-compact)", fontWeight: 300, fontSize: 12.5, lineHeight: "18px", color: "rgb(130,130,130)" }}>Upload 1–3 photos of your face and we'll match them against every picture in every album.</div>
            <div style={{ position: "relative", marginTop: 16, display: "flex", flexDirection: "column", gap: 9 }}>
              <button onClick={() => uploadInput.current?.click()} style={{ height: 42, border: 0, borderRadius: 12, background: "rgb(255,78,143)", fontFamily: "var(--font-compact)", fontWeight: 600, fontSize: 13.5, color: "rgb(255,255,255)", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 9, boxShadow: "0px 3px 8px -2px rgba(255,78,143,0.5)" }}>
                <svg viewBox="0 0 24 24" fill="none" stroke="rgb(255,255,255)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: 17, height: 17 }}><path d="M12 16 V4" /><path d="M7 9 L12 4 L17 9" /><path d="M4 16 V19 A1 1 0 0 0 5 20 H19 A1 1 0 0 0 20 19 V16" /></svg>
                Upload a photo
              </button>
              <button className="gl-ghost" onClick={() => cameraInput.current?.click()} style={{ height: 42, border: "0.8px solid rgb(232,232,232)", borderRadius: 12, background: "rgb(255,255,255)", fontFamily: "var(--font-compact)", fontWeight: 500, fontSize: 13.5, color: "rgb(50,50,50)", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 9 }}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: 17, height: 17 }}><path d="M4 8 H7.5 L9 5.5 H15 L16.5 8 H20 A1 1 0 0 1 21 9 V18 A1 1 0 0 1 20 19 H4 A1 1 0 0 1 3 18 V9 A1 1 0 0 1 4 8 Z" /><circle cx="12" cy="13.5" r="3.4" /></svg>
                Use camera
              </button>
            </div>
            <div style={{ position: "relative", marginTop: 14, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <span style={{ fontFamily: "var(--font-compact)", fontWeight: 300, fontSize: 11, color: "rgb(165,165,165)" }}>Your photo is never stored.</span>
              <span onClick={(e) => { e.stopPropagation(); setSelfiePanel(false); }} style={{ fontFamily: "var(--font-compact)", fontWeight: 500, fontSize: 11.5, color: "rgb(120,120,120)", cursor: "pointer" }}>Cancel</span>
            </div>
          </div>
        )}

        {/* Empty / error states */}
        {(loadError || (!photos.loading && shown.length === 0)) && (
          <div style={{ position: "absolute", left: 296, top: 200, width: 1580, textAlign: "center", fontFamily: "var(--font-ui)", fontWeight: 590, fontSize: 16.32, color: loadError ? "rgb(236,40,78)" : "rgb(147,147,147)" }}>
            {loadError ? loadError.message : matches ? "No pictures of you yet." : "Nothing here yet..."}
          </div>
        )}

        {/* Photo grid */}
        <div style={{ position: "absolute", left: 296, top: 174, width: 1610, height: 872, overflowY: "auto", overflowX: "hidden", scrollbarGutter: "stable", scrollSnapType: "y mandatory", display: "grid", gridTemplateColumns: "repeat(5,302.11px)", gridAutoRows: "233.248px", gap: "17px 14.39px", paddingBottom: 24, paddingRight: 42, boxSizing: "border-box" }}>
          {photos.loading && !photos.data && (
            <>
              <LoadingLabel>Loading pictures…</LoadingLabel>
              {Array.from({ length: 15 }, (_, i) => (
                <div key={`sk${i}`} aria-hidden="true" style={{ width: 302.11, height: 233.248 }}>
                  <Skeleton w={302.11} h={190.44} r={6.9} />
                  <Skeleton w={[170, 130, 150, 190, 120][i % 5]} h={12} style={{ marginTop: 12 }} />
                  <Skeleton w={90} h={10} style={{ marginTop: 7 }} />
                </div>
              ))}
            </>
          )}
          {shown.map((p) => {
            const isSel = sel.includes(p.id);
            const meta = p.confidence != null ? `${Math.round(p.confidence * 100)}% match` : p.date;
            return (
              <div key={p.id} onClick={() => onCardClick(p)} style={{ position: "relative", width: 302.11, height: 233.248, cursor: "pointer", scrollSnapAlign: "start" }}>
                <div style={{ position: "absolute", left: 0, top: 0, width: 302.11, height: 226.333, borderRadius: 7.977, background: "rgb(255,255,255)", boxShadow: "0px 0.997px 1.196px 0px rgba(0,0,0,0.15)" }}></div>
                <div style={{ position: "absolute", left: 0, top: 0, width: 302.11, height: 190.439, borderRadius: "7.977px 7.977px 0 0", background: "rgb(237,237,237)", overflow: "hidden" }}>
                  <img src={p.url} loading="lazy" style={{ width: 302.11, height: 190.439, objectFit: "cover", display: "block" }} alt={p.name} />
                </div>
                <span style={{ position: "absolute", left: 11.535, top: 196.089, fontWeight: 600, fontSize: 12.688, lineHeight: "23.069px", letterSpacing: "-0.577px", color: "rgb(0,0,0)", whiteSpace: "nowrap" }}>{p.name}</span>
                <span style={{ position: "absolute", right: 11.535, top: 197, fontWeight: 400, fontSize: 6.921, lineHeight: "11px", color: "rgb(0,0,0)", whiteSpace: "nowrap" }}>{meta}</span>
                {p.warnings.length > 0 && (
                  <span style={{ position: "absolute", right: 11.535, top: 207, fontWeight: 400, fontSize: 6.921, lineHeight: "11px", color: "rgb(160,120,40)", whiteSpace: "nowrap" }}>{warningText(p.warnings)}</span>
                )}
                {isSel && (
                  <>
                    <div style={{ position: "absolute", left: 0, top: 0, width: 302.11, height: 226.333, borderRadius: 7.977, boxShadow: "inset 0 0 0 2.5px rgb(255,78,143)", pointerEvents: "none" }}></div>
                    <div style={{ position: "absolute", left: 270, top: 11, width: 22, height: 22, borderRadius: "50%", background: "rgb(255,78,143)", color: "#fff", fontSize: 12, fontWeight: 600, display: "flex", alignItems: "center", justifyContent: "center", pointerEvents: "none" }}>✓</div>
                  </>
                )}
                {selectMode && !isSel && (
                  <div style={{ position: "absolute", left: 270, top: 11, width: 22, height: 22, borderRadius: "50%", background: "rgba(255,255,255,0.9)", boxShadow: "inset 0 0 0 1.5px rgb(210,210,210)", pointerEvents: "none" }}></div>
                )}
              </div>
            );
          })}
        </div>

        {/* Lightbox */}
        {lb && (
          <div onClick={() => setLightbox(null)} style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, background: "rgba(20,20,20,0.55)", backdropFilter: "blur(3px)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 40 }}>
            <div style={{ width: 1080, background: "rgb(255,255,255)", borderRadius: 16, overflow: "hidden", boxShadow: "0px 20px 60px -10px rgba(0,0,0,0.35)" }}>
              <div style={{ width: 1080, height: 680, background: "rgb(30,30,30)", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
                <img src={lb.url} style={{ maxWidth: 1080, maxHeight: 680, objectFit: "contain", display: "block" }} alt="preview" />
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 16, padding: "18px 24px" }}>
                <span style={{ fontWeight: 600, fontSize: 18, color: "rgb(0,0,0)" }}>{lb.name}</span>
                <span style={{ fontWeight: 300, fontSize: 14, color: "rgb(140,140,140)" }}>
                  {[lb.confidence != null && `${Math.round(lb.confidence * 100)}% match`, lb.date, lb.warnings.length > 0 && warningText(lb.warnings)].filter(Boolean).join(" · ")}
                </span>
                {matches && lb.albumId !== albumId && (
                  <span onClick={(e) => { e.stopPropagation(); router.push(`/albums/${lb.albumId}`); }} style={{ fontWeight: 500, fontSize: 13, color: "rgb(6,126,254)", cursor: "pointer" }}>Open its album</span>
                )}
                <button onClick={(e) => { e.stopPropagation(); download([lb]); }} style={{ marginLeft: "auto", height: 38, padding: "0 20px", border: 0, borderRadius: 1441, background: "rgb(255,78,143)", fontFamily: "var(--font-compact)", fontWeight: 600, fontSize: 13, color: "rgb(255,255,255)", cursor: "pointer", boxShadow: "0px 2px 6px -1px rgba(255,78,143,0.45)" }}>Download</button>
                <span style={{ fontWeight: 500, fontSize: 13, color: "rgb(160,160,160)" }}>Click anywhere to close</span>
              </div>
            </div>
          </div>
        )}

        {/* Toast */}
        {toast && (
          <div style={{ position: "absolute", left: "50%", top: 1000, transform: "translateX(-50%)", padding: "12px 22px", borderRadius: 1441, background: "rgb(42,42,42)", color: "#fff", fontWeight: 500, fontSize: 14, whiteSpace: "nowrap", zIndex: 50 }}>{toast}</div>
        )}
      </div>
    </Stage>
  );
}
