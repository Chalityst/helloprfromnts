/**
 * The big light-glass stage that frames every page: white surface fading
 * into a cool blue glow rising from the bottom (figma: rounded 30, inset
 * on a --surface-page background).
 */
export function Stage({ width = 1853, height = 980, children, style }) {
  return (
    <div
      style={{
        position: "relative",
        width,
        height,
        borderRadius: "var(--radius-stage)",
        overflow: "hidden",
        background:
          "linear-gradient(180deg, rgb(255,255,255) 0%, rgb(252,253,255) 45%, rgb(228,238,250) 75%, rgb(205,224,246) 100%)",
        boxShadow: "inset 0 1px 2px rgba(255,255,255,0.9), 0 2px 10px rgba(0,0,0,0.06)",
        ...style,
      }}
    >
      {/* soft blue ellipse glow (figma: rgba(53,141,231,0.54) ellipse, frosted) */}
      <div
        style={{
          position: "absolute",
          left: "-37%",
          top: "75%",
          width: "174%",
          height: "316%",
          borderRadius: "50%",
          background:
            "radial-gradient(closest-side, rgba(53,141,231,0.28), rgba(53,141,231,0.14) 55%, rgba(53,141,231,0) 72%)",
          filter: "blur(40px)",
          pointerEvents: "none",
        }}
      />
      {children}
    </div>
  );
}
