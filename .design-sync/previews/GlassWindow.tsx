import { GlassWindow } from "@helloprfromnts/design-system";

/** Empty frosted window (the Home screen's photo slots before photos load). */
export function Empty() {
  return (
    <div style={{ padding: 32, background: "var(--surface-page)" }}>
      <GlassWindow width={420} height={280} />
    </div>
  );
}

/** With photo content filling the card. */
export function WithPhoto() {
  return (
    <div style={{ padding: 32, background: "var(--surface-page)" }}>
      <GlassWindow width={420} height={280}>
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(135deg, #b1e473 0%, #0fa225 60%, #0a6b1a 100%)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "rgba(255,255,255,0.9)",
            fontFamily: "var(--font-ui)",
            fontWeight: 590,
            fontSize: 21.632,
          }}
        >
          Event photo
        </div>
      </GlassWindow>
    </div>
  );
}

/** Without the resize grabber. */
export function NoResize() {
  return (
    <div style={{ padding: 32, background: "var(--surface-page)" }}>
      <GlassWindow width={420} height={200} showResize={false} />
    </div>
  );
}
