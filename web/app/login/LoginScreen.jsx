"use client";
// HELLOPRFROMNTS — Login screen (Figma Login_Helloprfromnts, 1920x1080)
import React from "react";
import { useRouter } from "next/navigation";
import { Stage } from "../Stage";
import { ButtonLiquidGlass, TextField } from "../../ds";
import { getSession, login, register } from "../../lib/api";

export default function LoginScreen() {
  const router = useRouter();
  // The design only has the sign-in form; "register" mode adds the fields the
  // API needs to create a photographer account, in the same style.
  const [mode, setMode] = React.useState("login");
  const [form, setForm] = React.useState({ identifier: "", password: "", email: "", username: "", displayName: "" });
  const [error, setError] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  // Already signed in: skip the form.
  React.useEffect(() => { if (getSession()) router.replace("/dashboard"); }, [router]);
  const field = (name) => ({ value: form[name], onChange: (e) => setForm((f) => ({ ...f, [name]: e.target.value })) });

  const onSubmit = async (e) => {
    e?.preventDefault();
    if (busy) return;
    setError("");
    setBusy(true);
    try {
      if (mode === "login") {
        await login(form.identifier.trim(), form.password);
      } else {
        await register({
          email: form.email.trim(),
          username: form.username.trim(),
          password: form.password,
          displayName: form.displayName.trim() || form.username.trim(),
        });
      }
      router.push("/dashboard");
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };
  const switchMode = () => { setMode((m) => (m === "login" ? "register" : "login")); setError(""); };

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
        <form onSubmit={onSubmit} style={{ position: "absolute", left: 696, top: mode === "login" ? 456 : 440, width: 528, display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
          {mode === "login" ? (
            <>
              <TextField label="Username or email" width={528} {...field("identifier")} />
              <TextField label="Password" type="password" width={528} {...field("password")} />
            </>
          ) : (
            <>
              <TextField label="Email" type="email" width={528} {...field("email")} />
              <div style={{ display: "flex", gap: 12 }}>
                <TextField label="Username" width={258} {...field("username")} />
                <TextField label="Display name" width={258} {...field("displayName")} />
              </div>
              <TextField label="Password (8+ characters)" type="password" width={528} {...field("password")} />
            </>
          )}
          <div style={{ minHeight: 22, fontFamily: "var(--font-body)", fontSize: 14, color: "rgb(236,40,78)", textAlign: "center" }}>{error}</div>
          {/* Sits ~49px under the fields, where the template's 644 → 697 offset put it. */}
          {/* A plain <button> inside the form, so it submits the form (and Enter works). */}
          <ButtonLiquidGlass
            label={busy ? "One moment…" : mode === "login" ? "Let’s Login" : "Create account"}
            style={{ fontSize: "20px", padding: "10px 20px" }}
          />
          <span onClick={switchMode} style={{ marginTop: 6, fontFamily: "var(--font-body)", fontSize: 14, color: "rgb(150,150,150)", cursor: "pointer" }}>
            {mode === "login" ? "New photographer? Create an account" : "Already have an account? Log in"}
          </span>
        </form>
        <div style={{ position: "absolute", left: 0, bottom: 0, width: "100%", height: 26, background: "rgba(217,217,217,0.2)" }}></div>
      </div>
    </Stage>
  );
}
