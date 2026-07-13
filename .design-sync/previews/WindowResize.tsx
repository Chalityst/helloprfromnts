import { WindowResize } from "@helloprfromnts/design-system";

/** The grabber glyph as it sits in a window corner. */
export function InCorner() {
  return (
    <div
      style={{
        position: "relative",
        width: 220,
        height: 140,
        borderRadius: 20,
        background: "linear-gradient(180deg, #ffffff, #e8f1fb)",
        boxShadow: "0 8px 30px rgba(0,0,0,0.12)",
      }}
    >
      <div style={{ position: "absolute", right: 0, bottom: 0, opacity: 0.55 }}>
        <WindowResize />
      </div>
    </div>
  );
}

/** The glyph alone, on light and dark. */
export function OnSurfaces() {
  return (
    <div style={{ display: "flex", gap: 16 }}>
      <div style={{ padding: 16, background: "#ffffff", borderRadius: 12 }}>
        <WindowResize />
      </div>
      <div style={{ padding: 16, background: "var(--surface-stage)", borderRadius: 12, color: "#fff" }}>
        <WindowResize style={{ color: "#ffffff" }} />
      </div>
    </div>
  );
}
