"use client";
// HELLOPRFROMNTS — Home screen.
// Ported verbatim from the Claude Design project's templates/home/Home.dc.html
// (Figma Home_Helloprfromnts, 1920x3382). That template — not ui_kits/Home.jsx —
// is the authoritative source; the ui_kit version is a lower-fidelity sketch.
import React from "react";
import { useRouter } from "next/navigation";
import { Stage } from "./Stage";
import { ButtonLiquidGlass, EventBadge, AlbumCard, Icon } from "../ds";

// The .dc.html source sets these as SF Symbols glyphs (􀉬 U+10026C, 􀏆 U+1003C6,
// 􀆊 U+10018A). Those are Apple private-use codepoints that render as missing-
// glyph boxes off Apple platforms, so they are drawn from the design system's
// Lucide-style icon set instead.
const Glyph = ({ name, size }) => <Icon name={name} size={size} style={{ display: "block" }} />;

const ALBUM_DESC =
  "Sport game event placed on Narathiwat School. Contains Green, Yellow, Purple and Tangalo Team.";

export default function HomeScreen() {
  const router = useRouter();
  const onLogin = () => router.push("/login");
  const onAlbums = () => router.push("/albums");

  return (
    <Stage width={1920} height={3382}>
      <div style={{ position: "relative", width: 1920, height: 3382, background: "rgb(253,253,253)", overflow: "hidden", fontFamily: "var(--font-ui)", letterSpacing: "-0.01em" }}>

        {/* Top ticker + hairlines */}
        <div style={{ position: "absolute", left: 0, top: 9, width: "100%", textAlign: "center", fontFamily: "var(--font-ui)", fontWeight: 400, fontSize: 16, lineHeight: "34.093px", color: "rgb(150,150,150)" }}>Current event - Dokkeaw Games 2026 on 22 - 24 July 2026</div>
        <div style={{ position: "absolute", left: 0, top: 51, width: "100%", borderTop: "1px solid rgb(232,232,232)" }}></div>
        <div style={{ position: "absolute", left: 0, top: 196, width: "100%", borderTop: "1px solid rgb(232,232,232)" }}></div>

        {/* Wordmark, logo, header buttons */}
        <div style={{ position: "absolute", left: 179, top: 79, fontFamily: "var(--font-display)", fontSize: 40, color: "rgb(255,78,143)" }}>HELLOPRFROMNTS</div>
        <img src="/assets/hello_logo.png" style={{ position: "absolute", left: 922, top: 79, width: 77, height: 77 }} alt="HELLOPRFROMNTS logo" />
        <div style={{ position: "absolute", left: 175, top: 132 }}>
          <ButtonLiquidGlass label="For Photographer" symbol={<Glyph name="users-round" size={15} />} trailingSymbol={<Glyph name="chevron-right" size={11} />} onClick={onLogin} />
        </div>
        <div style={{ position: "absolute", left: 1478, top: 98 }}>
          <ButtonLiquidGlass label="Albums" symbol={<Glyph name="square-dashed" size={19} />} trailingSymbol={<Glyph name="chevron-right" size={14} />} size="lg" onClick={onAlbums} />
        </div>

        {/* "Made for narathiwat school students" + _Portfolio */}
        <div style={{ position: "absolute", left: 204, top: 277, whiteSpace: "nowrap", display: "block" }}>
          <div style={{ fontSize: 32, fontWeight: 500, lineHeight: "100%", position: "absolute", top: -15 }}>
            Made for <br />
            <span style={{ background: "rgb(229,243,253)", borderRadius: 5, padding: "0 4px", color: "#0688F0", display: "inline-block" }}>narathiwat</span> school
            <span style={{ fontFamily: "'Redaction 35',serif", fontStyle: "italic", fontWeight: 400, color: "#9a9a9a", marginLeft: 6 }}>students</span>
            <div style={{ position: "absolute", left: 138, top: -33, paddingTop: 20, fontFamily: "SA Xmas Mood", fontSize: 48, lineHeight: "120%", whiteSpace: "nowrap" }}>
              <span style={{ background: "linear-gradient(90deg, #1a1a1a 0%, #9a9a9a 100%)", WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>_Portfolio</span>
            </div>
          </div>
        </div>

        {/* Event date */}
        <div style={{ position: "absolute", left: 1362, top: 358, width: 320, textAlign: "right", fontFamily: "'SA Xmas Mood',cursive", fontSize: 32, lineHeight: "110%" }}>22 - 24 July<br />2026</div>

        {/* EVENT plate */}
        <div style={{ position: "absolute", left: 208, top: 377 }}>
          <EventBadge label="EVENT" style={{ position: "absolute", left: 1, top: 13 }} />
        </div>

        {/* Hero photo */}
        <div style={{ position: "absolute", left: 209, top: 441, width: 1502, height: 437, borderRadius: 8, overflow: "hidden", background: "rgb(217,217,217)" }}>
          <img src="/assets/photos/hero_event.png" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} alt="Dokkeaw Games crowd" />
        </div>

        {/* Hero caption — "DOKKEAW GAMES" and "2026" are separate runs */}
        <div style={{ position: "absolute", left: 1447, top: 894, fontFamily: "var(--font-ui)", fontWeight: 590, fontSize: 24 }}>DOKKEAW GAMES</div>
        <div style={{ position: "absolute", left: 1653, top: 895, fontSize: 24, fontFamily: "'Redaction 35', serif", fontWeight: 300, fontStyle: "italic" }}>2026</div>

        {/* Corner bracket mark */}
        <div style={{ position: "absolute", left: 208, top: 889, width: 28, height: 28 }}>
          <div style={{ position: "absolute", inset: 4, background: "linear-gradient(135deg, rgb(1,241,255) 0%, rgb(0,0,0) 55%)", clipPath: "polygon(100% 100%, 100% 30%, 70% 30%, 70% 0, 0 0, 0 30%, 30% 30%, 30% 100%)" }}></div>
        </div>

        {/* Section headline — multi-colored, centered */}
        <div style={{ position: "absolute", left: 0, top: 1030, width: "100%", textAlign: "center", fontFamily: "'SA Xmas Mood',cursive", fontSize: 96, whiteSpace: "nowrap" }}>
          <span style={{ color: "rgb(255, 78, 143)" }}>Photography </span>
          <span style={{ color: "rgb(193, 101, 255)" }}>that </span>
          <span style={{ color: "rgb(53, 141, 231)" }}>we</span>
          <span style={{ color: "rgb(0, 0, 0)", fontFamily: "'Redaction 35', serif", fontStyle: "italic", fontSize: 60 }}>takes</span>
        </div>

        <div style={{ position: "absolute", left: 884, top: 970, background: "rgba(54,42,34,0.26)", borderRadius: 3, padding: "10px 13px", fontFamily: "'Redaction 35',serif", fontStyle: "italic", fontSize: 14.727, color: "#fff" }}>SCROLL DOWN</div>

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
          <AlbumCard title="DOKKEAW GAMES 2026" description={ALBUM_DESC} image="/assets/photos/album_dokkeaw.png" badges={[{ label: "EVENT", color: "pink" }]} />
          <AlbumCard title="Basketball" description={ALBUM_DESC} image="/assets/photos/album_basketball.png" badges={[{ label: "ACTIVITY", color: "green" }, { label: "YELLOW", color: "yellow" }, { label: "GREEN", color: "green" }, { label: "PURPLE", color: "purple" }, { label: "TANGELO", color: "tangelo" }]} />
          <AlbumCard upcoming />
          <AlbumCard upcoming />
        </div>

        {/* See more */}
        <div style={{ position: "absolute", left: 877, top: 2888, width: 167, height: 55 }}>
          <ButtonLiquidGlass label="See more" trailingSymbol={<Glyph name="chevron-right" size={14} />} size="lg" onClick={onAlbums} style={{ width: "100%", height: "100%", fontSize: "22px" }} />
        </div>

        {/* Footer */}
        <div style={{ position: "absolute", left: 0, top: 2979, width: "100%", height: 403, background: "conic-gradient(from 90deg at 50% 50%, rgb(255,51,116) 180deg, rgb(255,210,226) 360deg)", overflow: "hidden" }}>
          <div style={{ position: "absolute", left: 93, top: 60, fontFamily: "'SA Xmas Mood',cursive", fontSize: 64, color: "#fff" }}>helloprfromnts</div>
          <img src="/assets/hello_logo_white.png" style={{ position: "absolute", left: 89, top: 156, width: 89, height: 89 }} alt="logo white" />
          <div style={{ position: "absolute", left: 736, top: 345, fontSize: 16, fontWeight: 500, color: "#fff" }}>Copyright © 2026 HELLOPRFROMNTS, Narathiwat School.</div>
        </div>
      </div>
    </Stage>
  );
}
