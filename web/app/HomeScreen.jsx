"use client";
// HELLOPRFROMNTS — Home screen.
// Ported verbatim from the Claude Design project's templates/home/Home.dc.html
// (Figma Home_Helloprfromnts, 1920x3382). That template — not ui_kits/Home.jsx —
// is the authoritative source; the ui_kit version is a lower-fidelity sketch.
import React from "react";
import { useRouter } from "next/navigation";
import { Stage } from "./Stage";
import { Reveal } from "./Reveal";
import { ButtonLiquidGlass, EventBadge, AlbumCard, Icon } from "../ds";
import { listAlbums } from "../lib/api";
import { useLoad } from "../lib/hooks";

// The .dc.html source sets these as SF Symbols glyphs (􀉬 U+10026C, 􀏆 U+1003C6,
// 􀆊 U+10018A). Those are Apple private-use codepoints that render as missing-
// glyph boxes off Apple platforms, so they are drawn from the design system's
// Lucide-style icon set instead.
const Glyph = ({ name, size }) => <Icon name={name} size={size} style={{ display: "block" }} />;

export default function HomeScreen() {
  const router = useRouter();
  const onLogin = () => router.push("/login");
  const onAlbums = () => router.push("/albums");
  const { data: albums } = useLoad(listAlbums, []);
  const previews = (albums || []).slice(0, 4);

  return (
    <Stage width={1920} height={3382}>
      <div style={{ position: "relative", width: 1920, height: 3382, background: "rgb(253,253,253)", overflow: "hidden", fontFamily: "var(--font-ui)", letterSpacing: "-0.01em" }}>

        {/* Top ticker + hairlines */}
        <div style={{ position: "absolute", left: 0, top: 9, width: "100%", textAlign: "center", fontFamily: "var(--font-ui)", fontWeight: 500, fontSize: 16, lineHeight: "34.093px", color: "rgb(150,150,150)" }}>Current event - Dokkeaw Games 2026 on 22 - 24 July 2026</div>
        <div style={{ position: "absolute", left: 0, top: 51, width: "100%", borderTop: "1px solid rgb(232,232,232)" }}></div>
        <div style={{ position: "absolute", left: 0, top: 196, width: "100%", borderTop: "1px solid rgb(232,232,232)" }}></div>

        {/* Wordmark, logo, header buttons */}
        <div style={{ position: "absolute", left: 179, top: 79, fontFamily: "var(--font-display)", fontSize: 40, color: "rgb(255,78,143)" }}>HELLOPRFROMNTS</div>
        <Reveal style={{ position: "absolute", left: 922, top: 79, width: 77, height: 77 }}>
          <img src="/assets/hello_logo.png" style={{ width: "100%", height: "100%", display: "block" }} alt="HELLOPRFROMNTS logo" />
        </Reveal>
        <div style={{ position: "absolute", left: 175, top: 132 }}>
          <ButtonLiquidGlass label="For Photographer" symbol={<Glyph name="users-round" size={18} />} trailingSymbol={<Glyph name="chevron-right" size={13} />} onClick={onLogin} style={{ fontSize: "18px", padding: "9px 18px", gap: "8px" }} />
        </div>
        <div style={{ position: "absolute", left: 1478, top: 98 }}>
          <ButtonLiquidGlass label="Albums" symbol={<Glyph name="square-dashed" size={22} />} trailingSymbol={<Glyph name="chevron-right" size={16} />} size="lg" onClick={onAlbums} style={{ fontSize: "22px", padding: "11px 22px", gap: "10px" }} />
        </div>

        {/* "Made for narathiwat school students" + _Portfolio */}
        <Reveal style={{ position: "absolute", left: 204, top: 277, whiteSpace: "nowrap", display: "block" }}>
          <div style={{ fontSize: 32, fontWeight: 500, lineHeight: "100%", position: "absolute", top: -15 }}>
            Made for <br />
            <span style={{ background: "rgb(229,243,253)", borderRadius: 5, padding: "0 4px", color: "#0688F0", display: "inline-block" }}>narathiwat</span> school
            <span style={{ fontFamily: "'Redaction 35',serif", fontStyle: "italic", fontWeight: 400, color: "#9a9a9a", marginLeft: 6 }}>students</span>
            <div style={{ position: "absolute", left: 138, top: -33, paddingTop: 20, fontFamily: "SA Xmas Mood", fontSize: 48, lineHeight: "120%", whiteSpace: "nowrap" }}>
              <span style={{ background: "linear-gradient(90deg, #1a1a1a 0%, #9a9a9a 100%)", WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>_Portfolio</span>
            </div>
          </div>
        </Reveal>

        {/* Event date */}
        <Reveal style={{ position: "absolute", left: 1362, top: 358, width: 320, textAlign: "right", fontFamily: "'SA Xmas Mood',cursive", fontSize: 32, lineHeight: "110%" }}>22 - 24 July<br />2026</Reveal>

        {/* EVENT plate */}
        <Reveal style={{ position: "absolute", left: 208, top: 377 }}>
          <EventBadge label="EVENT" style={{ position: "absolute", left: 1, top: 13 }} />
        </Reveal>

        {/* Hero photo */}
        <Reveal style={{ position: "absolute", left: 209, top: 441, width: 1502, height: 437, borderRadius: 8, overflow: "hidden", background: "rgb(217,217,217)" }}>
          <img src="/assets/photos/hero_event.png" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} alt="Dokkeaw Games crowd" />
        </Reveal>

        {/* Hero caption — "DOKKEAW GAMES" and "2026" are separate runs (different
            families). The template positions the year absolutely at left:1653,
            which only clears the first run in SF Pro Display; in any wider
            substitute the two collide. Laid out inline with a real gap instead,
            so the spacing holds whatever font resolves. The year keeps its 1px
            drop from the template via position:relative. */}
        <Reveal style={{ position: "absolute", left: 1447, top: 894, display: "flex", alignItems: "baseline", gap: 6, whiteSpace: "nowrap" }}>
          <span style={{ fontFamily: "var(--font-ui)", fontWeight: 590, fontSize: 24 }}>DOKKEAW GAMES</span>
          <span style={{ position: "relative", top: 1, fontSize: 24, fontFamily: "'Redaction 35', serif", fontWeight: 300, fontStyle: "italic" }}>2026</span>
        </Reveal>

        {/* Cyan tile with a down-right arrow */}
        <Reveal style={{ position: "absolute", left: 208, top: 889, width: 28, height: 28, background: "rgb(1,241,255)", borderRadius: 2 }}>
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none" stroke="rgb(20,20,20)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M6 6 L22 22 M22 11 L22 22 L11 22" />
          </svg>
        </Reveal>

        {/* Section headline — multi-colored, centered */}
        <Reveal style={{ position: "absolute", left: 0, top: 1030, width: "100%", textAlign: "center", fontFamily: "'SA Xmas Mood',cursive", fontSize: 96, whiteSpace: "nowrap" }}>
          <span style={{ color: "rgb(255, 78, 143)" }}>Photography </span>
          <span style={{ color: "rgb(193, 101, 255)" }}>that </span>
          <span style={{ color: "rgb(53, 141, 231)" }}>we</span>
          <span style={{ color: "rgb(0, 0, 0)", fontFamily: "'Redaction 35', serif", fontStyle: "italic", fontSize: 60 }}>takes</span>
        </Reveal>

        <Reveal style={{ position: "absolute", left: 884, top: 970, background: "rgba(54,42,34,0.26)", borderRadius: 3, padding: "10px 13px", fontFamily: "'Redaction 35',serif", fontStyle: "italic", fontSize: 14.727, color: "#fff" }}>SCROLL DOWN</Reveal>

        {/* Ambient blur field — sits behind everything */}
        <div style={{ position: "absolute", left: 0, top: 250, width: 1920, height: 2729, overflow: "hidden", pointerEvents: "none", zIndex: -1 }}>
          <div style={{ position: "absolute", left: -260, top: -100, width: 1284, height: 1359, borderRadius: "50%", background: "rgba(148,211,249,0.5)", filter: "blur(160px)" }}></div>
          <div style={{ position: "absolute", right: -360, top: 300, width: 1284, height: 1359, borderRadius: "50%", background: "rgba(148,211,249,0.5)", filter: "blur(160px)" }}></div>
          <div style={{ position: "absolute", left: 300, top: 1300, width: 1284, height: 1359, borderRadius: "50%", background: "rgba(148,211,249,0.45)", filter: "blur(180px)" }}></div>
          <div style={{ position: "absolute", left: -300, bottom: -200, width: 1100, height: 900, borderRadius: "50%", background: "rgba(255,210,226,0.55)", filter: "blur(160px)" }}></div>
          <div style={{ position: "absolute", right: -300, bottom: -250, width: 1100, height: 900, borderRadius: "50%", background: "rgba(255,210,226,0.55)", filter: "blur(160px)" }}></div>
        </div>

        {/* Album previews */}
        <div style={{ position: "absolute", left: 262, top: 1205, display: "grid", gridTemplateColumns: "668px 668px", gap: "42px 70px" }}>
          {/* The four slots show the newest albums; unfilled slots stay "Upcoming." */}
          {Array.from({ length: 4 }, (_, i) => {
            const a = previews[i];
            return (
              <Reveal key={a?.id ?? `upcoming-${i}`}>
                {a ? (
                  <div onClick={() => router.push(`/albums/${a.id}`)} style={{ cursor: "pointer" }}>
                    <AlbumCard
                      title={a.title.toUpperCase()}
                      description={a.description || `${a.photoCount} ${a.photoCount === 1 ? "picture" : "pictures"} · Narathiwat School.`}
                      image={a.coverPhotoUrl || undefined}
                      badges={[{ label: "EVENT", color: "pink" }]}
                    />
                  </div>
                ) : <AlbumCard upcoming />}
              </Reveal>
            );
          })}
        </div>

        {/* See more */}
        <Reveal style={{ position: "absolute", left: 877, top: 2888, width: 167, height: 55 }}>
          <ButtonLiquidGlass label="See more" trailingSymbol={<Glyph name="chevron-right" size={14} />} size="lg" onClick={onAlbums} style={{ width: "100%", height: "100%", fontSize: "22px" }} />
        </Reveal>

        {/* Footer — the pink panel itself stays put; its contents animate in */}
        <div style={{ position: "absolute", left: 0, top: 2979, width: "100%", height: 403, background: "conic-gradient(from 90deg at 50% 50%, rgb(255,51,116) 180deg, rgb(255,210,226) 360deg)", overflow: "hidden" }}>
          <Reveal style={{ position: "absolute", left: 93, top: 60, fontFamily: "'SA Xmas Mood',cursive", fontSize: 64, color: "#fff" }}>helloprfromnts</Reveal>
          <Reveal style={{ position: "absolute", left: 89, top: 156, width: 89, height: 89 }}>
            <img src="/assets/hello_logo_white.png" style={{ width: "100%", height: "100%", display: "block" }} alt="logo white" />
          </Reveal>
          {/* Weight 600 rather than the template's 500 — matches the semibold
              treatment in the reference render of this line. */}
          <Reveal style={{ position: "absolute", left: 736, top: 345, fontSize: 16, fontWeight: 600, color: "#fff" }}>Copyright © 2026 HELLOPRFROMNTS, Narathiwat School.</Reveal>
        </div>
      </div>
    </Stage>
  );
}
