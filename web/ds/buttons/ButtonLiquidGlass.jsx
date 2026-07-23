import React from "react";
// Liquid Glass pill button (Figma: "_Button - Liquid Glass" / "Liquid Glass - Regular - Small")
export function ButtonLiquidGlass({ label = "Label", children, symbol, trailingSymbol, mode = "light", size = "md", radius, onClick, style }) {
  const scale = { sm: 0.85, md: 1, lg: 1.3 }[size] ?? 1;
  const light = mode === "light";
  return (
    <button onClick={onClick} style={{
      display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 4 * scale,
      padding: `${6 * scale}px ${10 * scale}px ${6 * scale}px ${14 * scale}px`,
      borderRadius: radius ?? "var(--radius-button-pill)", border: "none", cursor: "pointer",
      background: light ? "rgba(255,255,255,0.55)" : "rgba(40,40,40,0.5)",
      boxShadow: light
        ? "0 14px 30px -10px rgba(0,0,0,0.22), 0 3px 8px rgba(0,0,0,0.06), inset 2px 2px 5px rgba(0,0,0,0.1), inset -2px -2px 5px rgba(255,255,255,0.8), inset 0 0 0 0.5px rgba(255,255,255,0.5)"
        : "0 14px 30px -10px rgba(0,0,0,0.5), 0 3px 8px rgba(0,0,0,0.2), inset 2px 2px 5px rgba(0,0,0,0.32), inset -2px -2px 5px rgba(255,255,255,0.22), inset 0 0 0 0.5px rgba(255,255,255,0.18)",
      backdropFilter: "blur(16px) saturate(1.4)", WebkitBackdropFilter: "blur(16px) saturate(1.4)",
      fontFamily: "var(--font-ui)", fontWeight: 510, fontSize: 15 * scale, lineHeight: `${18 * scale}px`,
      color: light ? "rgb(26,26,26)" : "rgb(245,245,245)", whiteSpace: "nowrap",
      transition: "opacity 120ms ease", ...style,
    }}
    onMouseEnter={(e) => (e.currentTarget.style.opacity = "0.9")}
    onMouseLeave={(e) => (e.currentTarget.style.opacity = "1")}>
      {symbol ? <span aria-hidden="true">{symbol}</span> : null}
      <span>{children ?? label}</span>
      {trailingSymbol ? <span aria-hidden="true" style={{ fontSize: 11 * scale, color: light ? "rgb(120,120,120)" : "rgb(200,200,200)" }}>{trailingSymbol}</span> : null}
    </button>
  );
}
