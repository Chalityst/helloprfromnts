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
        <div style={{ position: "absolute", left: 58, top: 91 }}>
          <div style={{ fontFamily: "var(--font-body)", fontStyle: "italic", fontSize: 32, lineHeight: "100%" }}>Made for <br /><span style={{ background: "var(--tint-blue)", borderRadius: 5, padding: "0 4px" }}>narathiwat</span> school students</div>
        </div>
        <img src="/assets/hello_logo.png" style={{ position: "absolute", left: 922, top: 98, width: 77, height: 77 }} alt="logo" />
        <div style={{ position: "absolute", left: 0, top: 190, width: "100%", display: "flex", justifyContent: "center" }}>
          <ButtonLiquidGlass label="For Photographer" symbol="􀉬" />
        </div>
        <div style={{ position: "absolute", left: 864, top: 320, fontFamily: "var(--font-display)", fontSize: 40, color: "rgba(0,0,0,0.42)" }}>Who Are you?</div>
        <div style={{ position: "absolute", left: 713, top: 368, fontFamily: "var(--font-display)", fontSize: 64, color: "var(--brand-pink)", whiteSpace: "nowrap" }}>HELLOPRFROMNTS</div>
        <div style={{ position: "absolute", left: 696, top: 456, display: "flex", flexDirection: "column", gap: 12 }}>
          <TextField label="Username" width={528} />
          <TextField label="Password" type="password" width={528} />
        </div>
        <div style={{ position: "absolute", left: 893, top: 644 }}>
          <ButtonLiquidGlass label="Let’s Login" onClick={onLogin} />
        </div>
        <div style={{ position: "absolute", left: 0, bottom: 0, width: "100%", height: 26, background: "rgba(217,217,217,0.2)" }}></div>
      </div>
    </Stage>
  );
}
