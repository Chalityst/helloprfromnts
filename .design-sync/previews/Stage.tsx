import { Stage, Marquee, GlassPill } from "@helloprfromnts/design-system";

/** The stage surface with its blue bottom glow, scaled down. */
export function Surface() {
  return (
    <div style={{ padding: 24, background: "var(--surface-page)" }}>
      <Stage width={800} height={420} />
    </div>
  );
}

/** Composed as a mini page: marquee above, pill inside the stage. */
export function MiniPage() {
  return (
    <div style={{ width: 800, background: "var(--surface-page)" }}>
      <Marquee width={800} />
      <div style={{ padding: "14px 14px 20px" }}>
        <Stage width={772} height={380}>
          <div style={{ position: "absolute", left: 0, top: 130, width: "100%", textAlign: "center" }}>
            <div
              style={{
                fontFamily: "var(--font-ui)",
                fontWeight: 590,
                fontSize: 34,
                color: "var(--text-primary)",
                marginBottom: 20,
              }}
            >
              DOKKEAWGAMES2027
            </div>
            <GlassPill label="Find Your Selfies" />
          </div>
        </Stage>
      </div>
    </div>
  );
}
