"use client";
// HELLOPRFROMNTS — All Albums grid.
// Responsive variant: rather than the fixed 1920 canvas, the page flows and the
// grid reflows 4 → 3 → 2 → 1 columns as the viewport narrows. Tile internals use
// container-query units (cqw) so each card keeps the exact proportions from
// templates/albums/Albums.dc.html at any size.
import React from "react";
import { useRouter } from "next/navigation";
import { ButtonLiquidGlass, Icon } from "../../ds";
import { listAlbums, formatDate } from "../../lib/api";
import { useLoad } from "../../lib/hooks";
import { LoadingLabel, Skeleton } from "../Skeleton";

const Glyph = ({ name, size }) => <Icon name={name} size={size} style={{ display: "block" }} />;

// Thai titles use the Thai face/metrics from the template; everything else the Latin ones.
const isThai = (s) => /[฀-๿]/.test(s);

/** API album → the fields the tile template uses. "place" carries the picture count (albums have no location). */
const toTile = (album) => ({
  id: album.id,
  title: album.title,
  place: `${album.photoCount} ${album.photoCount === 1 ? "picture" : "pictures"}`,
  date: formatDate(album.createdAt),
  cover: album.coverPhotoUrl,
  colors: [album.colorFrom, album.colorTo],
  thai: isThai(album.title),
  en: !isThai(album.title),
});

// px → cqw, based on the tile's native 261.915px width (100cqw).
const cq = (px) => `${(px / 261.915 * 100).toFixed(3)}cqw`;

function AlbumTile({ a, onClick }) {
  return (
    <div onClick={onClick} style={{ containerType: "inline-size", aspectRatio: "261.915 / 208", cursor: onClick ? "pointer" : undefined }}>
      <div style={{ position: "relative", width: "100%", height: "100%" }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: "100%", height: cq(196.22), borderRadius: cq(6.91525), background: "rgb(255,255,255)", boxShadow: `0px ${cq(0.864)} ${cq(1.037)} 0px rgba(0,0,0,0.15)` }}></div>
        <div style={{ position: "absolute", left: 0, top: 0, width: "100%", height: cq(165.102), borderRadius: `${cq(6.91525)} ${cq(6.91525)} 0 0`, background: "rgb(237,237,237)", overflow: "hidden" }}>
          {a.cover ? <img src={a.cover} alt={a.title} loading="lazy" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} /> : null}
        </div>
        {/* Team colour strip along the bottom of the cover */}
        {a.colors ? <div style={{ position: "absolute", left: 0, top: cq(162.102), width: "100%", height: cq(3), background: `linear-gradient(90deg, ${a.colors[0]}, ${a.colors[1]})` }}></div> : null}
        {a.thai ? (
          <span style={{ position: "absolute", left: cq(10), top: cq(171), width: cq(150), fontFamily: "var(--font-thai)", fontWeight: 600, fontSize: cq(8), lineHeight: cq(10), letterSpacing: cq(-0.5), color: "rgb(0,0,0)" }}>{a.title}</span>
        ) : null}
        {a.en ? (
          <span style={{ position: "absolute", left: cq(10), top: cq(169), width: cq(150), fontFamily: "var(--font-compact)", fontWeight: 600, fontSize: cq(11), lineHeight: cq(20), letterSpacing: cq(-0.5), color: "rgb(0,0,0)", whiteSpace: "nowrap" }}>{a.title}</span>
        ) : null}
        <span style={{ position: "absolute", left: cq(192), top: cq(171), fontFamily: "var(--font-thai)", fontWeight: 400, fontSize: cq(6), lineHeight: cq(8), color: "rgb(0,0,0)", textAlign: "right", display: "block", width: cq(64) }}>{a.place}</span>
        <span style={{ position: "absolute", left: cq(218), top: cq(180), fontFamily: "var(--font-compact)", fontWeight: 400, fontSize: cq(6), color: "rgb(0,0,0)", whiteSpace: "nowrap" }}>{a.date}</span>
        {a.place ? (
          <span style={{ position: "absolute", left: cq(189), top: cq(173), width: cq(8), height: cq(8), color: "rgb(132,130,130)" }}>
            <Icon name="map-pin-check-inside" size="100%" style={{ position: "absolute", left: 0, top: 0 }} />
          </span>
        ) : null}
      </div>
    </div>
  );
}

export default function AlbumsScreen() {
  const router = useRouter();
  const { data: albums, error, loading } = useLoad(listAlbums, []);
  const tiles = (albums || []).map(toTile);
  return (
    <div className="albums-page">
      <style>{`
        .albums-page { min-height: 100vh; background: #fff; font-family: var(--font-body); }
        /* 9px above + 8px below the 34px text line places the hairline at y≈51,
           matching the gap under the Home page ticker. */
        .albums-ticker { text-align: center; font-family: var(--font-ui); font-weight: 500; font-size: 16px; line-height: 34.093px; color: rgb(150,150,150); padding: 9px 0 8px; border-bottom: 1px solid rgb(232,232,232); }
        .albums-header { display: flex; align-items: center; justify-content: space-between; gap: 24px; padding: 24px 40px; border-bottom: 0.5px solid rgb(232,232,232); flex-wrap: wrap; }
        .albums-brand { display: flex; align-items: center; gap: 16px; }
        .albums-body { display: flex; align-items: flex-start; gap: 30px; padding: 28px 40px 60px; }
        .albums-rail { flex: 0 0 200px; }
        .albums-main { flex: 1 1 auto; min-width: 0; }
        .albums-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 34px 18px; margin-top: 22px; }
        @media (max-width: 1180px) { .albums-grid { grid-template-columns: repeat(3, 1fr); } }
        @media (max-width: 820px)  { .albums-body { padding: 24px 24px 48px; gap: 20px; } .albums-rail { flex-basis: 150px; } .albums-grid { grid-template-columns: repeat(2, 1fr); } }
        @media (max-width: 520px)  { .albums-body { flex-direction: column; } .albums-rail { flex-basis: auto; } .albums-grid { grid-template-columns: 1fr; } }
      `}</style>

      <div className="albums-ticker">Current event - Dokkeaw Games 2026 on 22 - 24 July 2026</div>

      <div className="albums-header">
        <div className="albums-brand">
          <img src="/assets/hello_logo.png" style={{ width: 72, height: 72, flexShrink: 0 }} alt="HELLOPRFROMNTS logo" />
          <div>
            <div style={{ fontFamily: "'SA Xmas Mood',cursive", fontSize: 24, color: "rgb(255,78,143)", lineHeight: 1 }}>HELLOPRFROMNTS</div>
            {/* Two-line block with the "_Portfolio" flourish, matching the Home
                header (rendered here at the Albums brand's smaller 24px scale). */}
            <div style={{ position: "relative", marginTop: 4, fontFamily: "var(--font-body)", fontSize: 16, fontWeight: 500, lineHeight: "130%", color: "rgb(0,0,0)", whiteSpace: "nowrap" }}>
              Made for <br />
              <span style={{ background: "rgb(229,243,253)", borderRadius: 5, padding: "0 4px", color: "#0688F0" }}>narathiwat</span> school
              <span style={{ fontFamily: "'Redaction 35',serif", fontStyle: "italic", fontWeight: 400, color: "#9a9a9a", marginLeft: 5 }}>students</span>
              <span style={{ position: "absolute", left: 70, top: -2, fontFamily: "'SA Xmas Mood',cursive", fontSize: 24, whiteSpace: "nowrap", background: "linear-gradient(90deg, #1a1a1a 0%, #9a9a9a 100%)", WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>_Portfolio</span>
            </div>
          </div>
        </div>
        <ButtonLiquidGlass label="For Photographer" symbol={<Glyph name="users-round" size={15} />} onClick={() => router.push("/login")} />
      </div>

      <div className="albums-body">
        <aside className="albums-rail">
          <div style={{ fontFamily: "var(--font-compact)", fontWeight: 300, fontSize: 14, color: "rgb(130,130,130)" }}>General</div>
          <div onClick={() => router.push("/")} style={{ display: "flex", alignItems: "center", gap: 10, margin: "14px 0", color: "rgba(0,0,0,0.65)", cursor: "pointer" }}>
            <Icon name="house" size={22} />
            <span style={{ fontFamily: "var(--font-compact)", fontWeight: 300, fontSize: 14, color: "rgb(60,60,60)" }}>Home</span>
          </div>
          <div style={{ fontFamily: "var(--font-compact)", fontWeight: 300, fontSize: 14, color: "rgb(130,130,130)" }}>Category</div>
        </aside>

        <main className="albums-main">
          <div style={{ fontFamily: "var(--font-compact)", fontWeight: 400, fontSize: 16, color: "rgb(148,148,148)" }}>
            All Albums{albums ? ` · ${albums.length}` : ""}
          </div>
          {error ? (
            <div style={{ marginTop: 22, fontFamily: "var(--font-compact)", fontSize: 14, color: "rgb(236,40,78)" }}>{error.message}</div>
          ) : !loading && tiles.length === 0 ? (
            <div style={{ marginTop: 22, fontFamily: "var(--font-compact)", fontSize: 14, color: "rgb(150,150,150)" }}>No albums yet — photographers add them from the dashboard.</div>
          ) : null}
          <div className="albums-grid">
            {loading && !albums && Array.from({ length: 8 }, (_, i) => (
              <div key={`sk${i}`} aria-hidden="true" style={{ aspectRatio: "261.915 / 208" }}>
                <Skeleton w="100%" h="80%" r={7} />
                <Skeleton w={["60%", "45%", "70%", "50%"][i % 4]} h={12} style={{ marginTop: "4%" }} />
              </div>
            ))}
            {loading && !albums && <LoadingLabel>Loading albums…</LoadingLabel>}
            {tiles.map((a) => <AlbumTile key={a.id} a={a} onClick={() => router.push(`/albums/${a.id}`)} />)}
          </div>
        </main>
      </div>
    </div>
  );
}
