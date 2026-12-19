import React from "react";
// Login text field (Figma Login frame): SA Xmas Mood label + 41.6px-radius inset-stroke input
export function TextField({ label = "Username", type = "text", value, onChange, placeholder = "", width = 528, style, ...inputProps }) {
  return (
    <label style={{ display: "block", width, ...style }}>
      <span style={{ display: "block", marginLeft: 15, marginBottom: 4, fontFamily: "var(--font-display)", fontWeight: 400, fontSize: 16, color: "var(--text-primary)" }}>{label}</span>
      <input {...inputProps} type={type} value={value} onChange={onChange} placeholder={placeholder} style={{
        width: "100%", height: 58, boxSizing: "border-box", padding: "0 24px",
        borderRadius: "var(--radius-input)", border: "none", outline: "none", background: "transparent",
        boxShadow: "var(--stroke-input)", fontFamily: "var(--font-body)", fontSize: 18, color: "var(--text-primary)",
      }} />
    </label>
  );
}
