import { GlassSlab, DokkeawMark } from "@helloprfromnts/design-system";

/** The Home-Transitions hero: slab refracting the title cluster beneath it. */
export function OverTitle() {
  return (
    <div
      style={{
        position: "relative",
        width: 860,
        height: 320,
        background: "linear-gradient(180deg, #ffffff 0%, #e4eefa 75%, #cde0f6 100%)",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 120,
          width: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 18,
          fontFamily: "var(--font-ui)",
          fontWeight: 590,
          fontSize: 51.518,
          color: "var(--text-primary)",
        }}
      >
        <DokkeawMark />
        <span>DOKKEAWGAMES2027</span>
      </div>
      <div style={{ position: "absolute", left: 70, top: 48 }}>
        <GlassSlab width={720} height={225} radius={50} />
      </div>
    </div>
  );
}

/** Smaller slab over colorful content showing the refraction edge band. */
export function OverTeamColors() {
  return (
    <div
      style={{
        position: "relative",
        width: 640,
        height: 240,
        background:
          "linear-gradient(90deg, var(--team-purple), var(--team-green), var(--team-tangelo), var(--team-yellow))",
        overflow: "hidden",
      }}
    >
      <div style={{ position: "absolute", left: 80, top: 45 }}>
        <GlassSlab width={480} height={150} radius={40} />
      </div>
    </div>
  );
}
