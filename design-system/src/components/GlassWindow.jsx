import { WindowResize } from "./WindowResize.jsx";

/**
 * Frosted glass window card: white top fading into cool blue, soft drop
 * shadow, resize grabber bottom-right. Children (e.g. a photo) fill the card.
 */
export function GlassWindow({ width, height, children, showResize = true, style }) {
  return (
    <div
      style={{
        position: "relative",
        width,
        height,
        borderRadius: 20.306,
        overflow: "hidden",
        background: children
          ? undefined
          : "linear-gradient(180deg, rgba(255,255,255,0.98) 0%, rgba(244,248,253,0.92) 40%, rgba(196,219,245,0.85) 100%)",
        backdropFilter: "blur(24px)",
        WebkitBackdropFilter: "blur(24px)",
        boxShadow: "var(--shadow-window-sm), inset 0 1px 1px rgba(255,255,255,0.9)",
        ...style,
      }}
    >
      {children}
      {showResize && (
        <div style={{ position: "absolute", right: 0, bottom: 0, opacity: 0.55 }}>
          <WindowResize />
        </div>
      )}
    </div>
  );
}
