import { DokkeawMark } from "@helloprfromnts/design-system";

/** The wordmark lockup from the Home title. */
export function TitleLockup() {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 18, padding: 16 }}>
      <DokkeawMark />
      <span
        style={{
          fontFamily: "var(--font-ui)",
          fontWeight: 590,
          fontSize: 51.518,
          whiteSpace: "nowrap",
          color: "var(--text-primary)",
        }}
      >
        DOKKEAWGAMES2027
      </span>
    </div>
  );
}

/** Sizes and colors. */
export function Sizes() {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 20, padding: 16 }}>
      <DokkeawMark size={24} />
      <DokkeawMark size={40} />
      <DokkeawMark size={64} color="var(--team-purple-deep)" />
    </div>
  );
}
