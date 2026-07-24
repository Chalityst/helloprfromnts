"use client";
// HELLOPRFROMNTS — All Albums grid.
// Ported verbatim from the Claude Design project's templates/albums/Albums.dc.html
// (Figma Albums_Helloprfromnts, 1920x1080).
import React from "react";
import { useRouter } from "next/navigation";
import { Stage } from "../Stage";
import { ButtonLiquidGlass, Icon } from "../../ds";

// The .dc.html sets this as the SF Symbols glyph 􀉬 (U+10026C), an Apple
// private-use codepoint that renders as a missing-glyph box off Apple
// platforms, so it is drawn from the Lucide-style icon set instead.
const Glyph = ({ name, size }) => <Icon name={name} size={size} style={{ display: "block" }} />;

const en = { en: true, thai: false };
const th = { en: false, thai: true };

const ALBUMS = [
  { title: "DOKKEAW GAMES 2026", place: "Narathiwat School.", date: "22 July 2026", ...en },
  { title: "DOKKEAW GAMES 2027", place: "Narathiwat School.", date: "22 July 2026", ...en },
  { title: "กิจกรรมทำอาหาร", place: "Narathiwat School.", date: "25 July 2026", ...th },
  { title: "กิจกรรมวิ่งบนนราธิวาส ในเนื่องวันหิวขนม แห่งชาติ", place: "หาดนราทัศน์ สวนหลวง..", date: "28 July 2026", ...th },
  ...Array.from({ length: 20 }, () => ({ title: "", place: "", date: "", ...en })),
];

function AlbumTile({ a }) {
  return (
    <div style={{ position: "relative", width: 261.915, height: 208 }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: 261.915, height: 196.22, borderRadius: 6.91525, background: "rgb(255,255,255)", boxShadow: "0px 0.864px 1.037px 0px rgba(0,0,0,0.15)" }}></div>
      <div style={{ position: "absolute", left: 0, top: 0, width: 261.915, height: 165.102, borderRadius: "6.91525px 6.91525px 0 0", background: "rgb(237,237,237)" }}></div>
      {a.thai ? (
        <span style={{ position: "absolute", left: 10, top: 171, width: 150, fontFamily: "'Noto Sans Thai',Poppins,sans-serif", fontWeight: 600, fontSize: 8, lineHeight: "10px", letterSpacing: "-0.5px", color: "rgb(0,0,0)" }}>{a.title}</span>
      ) : null}
      {a.en ? (
        <span style={{ position: "absolute", left: 10, top: 169, width: 150, fontFamily: "Poppins,sans-serif", fontWeight: 600, fontSize: 11, lineHeight: "20px", letterSpacing: "-0.5px", color: "rgb(0,0,0)", whiteSpace: "nowrap" }}>{a.title}</span>
      ) : null}
      <span style={{ position: "absolute", left: 192, top: 171, fontFamily: "Poppins,'Noto Sans Thai',sans-serif", fontWeight: 400, fontSize: 6, lineHeight: "8px", color: "rgb(0,0,0)", textAlign: "right", display: "block", width: 64 }}>{a.place}</span>
      <span style={{ position: "absolute", left: 218, top: 180, fontFamily: "Poppins,sans-serif", fontWeight: 400, fontSize: 6, color: "rgb(0,0,0)", whiteSpace: "nowrap" }}>{a.date}</span>
      {/* The template nests the icon with `top:-10px`. That offset compensates
          for the design-canvas <x-import> wrapper sitting in inline flow; here
          the SVG is positioned directly, so applying it would lift the pin off
          the place text and onto the thumbnail. Position comes from the
          wrapper's own left/top instead. */}
      <span style={{ position: "absolute", left: 189, top: 173, width: 8, height: 8, color: "rgb(132,130,130)" }}>
        <Icon name="map-pin-check-inside" size={8} style={{ position: "absolute", left: 0, top: 0 }} />
      </span>
    </div>
  );
}

export default function AlbumsScreen() {
  const router = useRouter();
  return (
    <Stage width={1920} height={1080}>
      <div style={{ position: "relative", width: 1920, height: 1080, background: "rgb(255,255,255)", overflow: "hidden", fontFamily: "Inter,-apple-system,sans-serif" }}>

        {/* Top ticker + rules */}
        <div style={{ position: "absolute", left: 0, top: 9, width: "100%", textAlign: "center", fontFamily: "var(--font-ui)", fontWeight: 510, fontSize: 16, lineHeight: "34.093px", color: "rgb(150,150,150)" }}>Current event - Dokkeaw Games 2026 on 22 - 24 July 2026</div>
        <div style={{ position: "absolute", left: 0, top: 53, width: 1920, height: 26, background: "rgba(217,217,217,0.2)" }}></div>
        <div style={{ position: "absolute", left: 0, top: 51, width: "100%", borderTop: "0.5px solid rgb(232,232,232)" }}></div>

        {/* Brand block */}
        <img src="/assets/hello_logo.png" style={{ position: "absolute", left: 25, top: 94, width: 89, height: 89 }} alt="HELLOPRFROMNTS logo" />
        <div style={{ position: "absolute", left: 118, top: 100, fontFamily: "'SA Xmas Mood',cursive", fontSize: 24, color: "rgb(255,78,143)", lineHeight: 1 }}>HELLOPRFROMNTS</div>
        <div style={{ position: "absolute", left: 118, top: 128, fontFamily: "Inter,'Noto Sans Thai',sans-serif", fontSize: 16, fontWeight: 500, lineHeight: "130%", color: "rgb(0,0,0)" }}>
          Made for <br />
          <span style={{ background: "rgb(229,243,253)", borderRadius: 5, padding: "0 4px", color: "#0688F0", display: "inline-block" }}>narathiwat</span> school
          <span style={{ fontFamily: "'Redaction 35',serif", fontStyle: "italic", fontWeight: 400, color: "#9a9a9a", marginLeft: 5 }}>students</span>
        </div>

        <div style={{ position: "absolute", left: 1645, top: 116 }}>
          <ButtonLiquidGlass label="For Photographer" symbol={<Glyph name="users-round" size={15} />} onClick={() => router.push("/login")} />
        </div>

        <div style={{ position: "absolute", left: 0, top: 197, width: "100%", borderTop: "0.5px solid rgb(232,232,232)" }}></div>

        {/* Left category rail */}
        <div style={{ position: "absolute", left: 0, top: 197, width: 251, height: 883, background: "rgb(250,250,250)" }}>
          <div style={{ position: "absolute", left: 99, top: 53, fontFamily: "Poppins,sans-serif", fontWeight: 300, fontSize: 14, color: "rgb(60,60,60)" }}>Home</div>
        </div>
        <div style={{ position: "absolute", left: 28, top: 214, fontFamily: "Poppins,sans-serif", fontWeight: 300, fontSize: 14, color: "rgb(130,130,130)" }}>General</div>
        <div style={{ position: "absolute", left: 49, top: 242, color: "rgba(0,0,0,0.65)" }}>
          <Icon name="house" size={24} style={{ position: "absolute", left: 12, top: 5 }} />
        </div>
        <div style={{ position: "absolute", left: 32, top: 290, fontFamily: "Poppins,sans-serif", fontWeight: 300, fontSize: 14, color: "rgb(130,130,130)" }}>Category</div>

        {/* Grid */}
        <div style={{ position: "absolute", left: 281, top: 214, fontFamily: "Poppins,sans-serif", fontWeight: 400, fontSize: 16, color: "rgb(148,148,148)" }}>All Albums</div>
        <div style={{ position: "absolute", left: 281, top: 263, width: 1614, display: "grid", gridTemplateColumns: "repeat(6, 261.915px)", gap: "34px 15px" }}>
          {ALBUMS.map((a, i) => <AlbumTile key={i} a={a} />)}
        </div>
      </div>
    </Stage>
  );
}
