"use client";
// HELLOPRFROMNTS — Login screen (Figma Login_Helloprfromnts, 1920x1080)
import React from "react";
import { useRouter } from "next/navigation";
import { Stage } from "../Stage";
import { ButtonLiquidGlass, TextField } from "../../ds";

export default function LoginScreen() {
  const router = useRouter();
  const onLogin = () => router.push("/dashboard");
  return (
    <Stage width={1920} height={1080}>
      <div style={{ position: "relative", width: 1920, height: 1080, background: "#fff", overflow: "hidden", fontFamily: "var(--font-body)" }}>
        <div style={{ position: "absolute", left: 0, top: 53, width: "100%", height: 26, background: "rgba(217,217,217,0.2)" }}></div>
        <div style={{ position: "absolute", left: 0, top: 9, width: "100%", textAlign: "center", fontFamily: "var(--font-ui)", fontWeight: 500, fontSize: 16, lineHeight: "34.093px", color: "var(--text-topbar)", borderBottom: "0.5px solid var(--border-hairline)", paddingBottom: 8 }}>Current event - Dokkeaw Games 2026 on 22 - 24 July 2026</div>
        {/* "Made for _Portfolio" block, matching the Home header treatment. */}
        <div style={{ position: "absolute", left: 58, top: 101, whiteSpace: "nowrap" }}>
          <div style={{ position: "relative", fontSize: 32, fontWeight: 500, lineHeight: "100%" }}>
            Made for <br />
            <span style={{ background: "var(--tint-blue)", borderRadius: 5, padding: "0 4px", color: "#0688F0", display: "inline-block" }}>narathiwat</span> school
            <span style={{ fontFamily: "'Redaction 35',serif", fontStyle: "italic", fontWeight: 400, color: "#9a9a9a", marginLeft: 6 }}>students</span>
            <div style={{ position: "absolute", left: 138, top: -33, paddingTop: 20, fontFamily: "'SA Xmas Mood',cursive", fontSize: 48, lineHeight: "120%", whiteSpace: "nowrap" }}>
              <span style={{ background: "linear-gradient(90deg, #1a1a1a 0%, #9a9a9a 100%)", WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>_Portfolio</span>
            </div>
          </div>
        </div>
        <img src="/assets/hello_logo.png" style={{ position: "absolute", left: 922, top: 98, width: 77, height: 77 }} alt="logo" />
        <div style={{ position: "absolute", left: 864, top: 320, fontFamily: "var(--font-display)", fontSize: 40, color: "rgba(0,0,0,0.42)" }}>Who Are you?</div>
        <div style={{ position: "absolute", left: 713, top: 368, fontFamily: "var(--font-display)", fontSize: 64, color: "var(--brand-pink)", whiteSpace: "nowrap" }}>HELLOPRFROMNTS</div>
        <div style={{ position: "absolute", left: 696, top: 456, display: "flex", flexDirection: "column", gap: 12 }}>
          <TextField label="Username" width={528} />
          <TextField label="Password" type="password" width={528} />
        </div>
        {/* Clears the password field (bottom ≈648): the template's 644 assumed a
            shorter field stack and overlapped it. */}
        <div style={{ position: "absolute", left: 888, top: 697 }}>
          <ButtonLiquidGlass label="Let’s Login" onClick={onLogin} style={{ fontSize: "20px", padding: "10px 20px" }} />
        </div>
        <div style={{ position: "absolute", left: 0, bottom: 0, width: "100%", height: 26, background: "rgba(217,217,217,0.2)" }}></div>
      </div>
    </Stage>
  );
}
